import { drizzle } from "drizzle-orm/d1";
import { user, analyticsBackfill } from "../../db/schema";
import { emitPlatformEvent } from "../../utils/analytics";
import type { AdminContext } from "../../types/admin-context";

const BATCH_SIZE = 50;

interface BackfillResult {
  processed: number;
  skipped: number;
  events: {
    post_created: number;
    follow: number;
    comment_created: number;
  };
  errors: string[];
}

interface UserBackfillOutcome {
  userId: string;
  processed: boolean;
  postIds: string[];
  postCount: number;
  followCount: number;
  error: string | undefined;
}

async function backfillUser(
  userId: string,
  env: Env,
  dataset: AnalyticsEngineDataset,
): Promise<UserBackfillOutcome> {
  try {
    const durableUser = env.DURABLE_USER.getByName(userId);
    const [storedUser, posts, following] = await Promise.all([
      durableUser.getStoredUser(),
      durableUser.listPosts(),
      durableUser.getFollowing(),
    ]);

    if (!storedUser) {
      return {
        userId,
        processed: false,
        postIds: [],
        postCount: 0,
        followCount: 0,
        error: undefined,
      };
    }

    for (const post of posts) {
      emitPlatformEvent(dataset, "post_created", userId, post.postId);
    }
    for (const f of following) {
      emitPlatformEvent(dataset, "follow", userId, f.followingId);
    }

    return {
      userId,
      processed: true,
      postIds: posts.map((p) => p.postId),
      postCount: posts.length,
      followCount: following.length,
      error: undefined,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      userId,
      processed: false,
      postIds: [],
      postCount: 0,
      followCount: 0,
      error: msg,
    };
  }
}

export async function handleAnalyticsBackfill(c: AdminContext) {
  const db = drizzle(c.env.DB);
  const dataset = c.env.PLATFORM_EVENTS;

  // 1. Find unbackfilled users
  const backfilledRows = await db
    .select({ userId: analyticsBackfill.userId })
    .from(analyticsBackfill);
  const backfilledIds = new Set(backfilledRows.map((r) => r.userId));

  const allUsers = await db.select({ id: user.id }).from(user);
  const toProcess = allUsers.filter((u) => !backfilledIds.has(u.id));

  if (toProcess.length === 0) {
    return c.json({
      processed: 0,
      skipped: allUsers.length,
      events: { post_created: 0, follow: 0, comment_created: 0 },
      errors: [],
    });
  }

  const result: BackfillResult = {
    processed: 0,
    skipped: 0,
    events: { post_created: 0, follow: 0, comment_created: 0 },
    errors: [],
  };

  const allPostIds = new Set<string>();

  // 2. Process users in parallel batches
  for (let i = 0; i < toProcess.length; i += BATCH_SIZE) {
    const batch = toProcess.slice(i, i + BATCH_SIZE);
    const outcomes = await Promise.all(
      batch.map((u) => backfillUser(u.id, c.env, dataset)),
    );

    // Record results + mark backfilled in D1
    const now = new Date().toISOString();
    for (const outcome of outcomes) {
      if (outcome.error) {
        result.errors.push(`user=${outcome.userId}: ${outcome.error}`);
        continue;
      }

      if (outcome.processed) {
        result.processed++;
        result.events.post_created += outcome.postCount;
        result.events.follow += outcome.followCount;
      } else {
        result.skipped++;
      }

      for (const postId of outcome.postIds) {
        allPostIds.add(postId);
      }

      await db
        .insert(analyticsBackfill)
        .values({ userId: outcome.userId, backfilledAt: now })
        .onConflictDoNothing();
    }
  }

  // 3. Comments: fetch posts in parallel batches
  const postIdArray = [...allPostIds];
  for (let i = 0; i < postIdArray.length; i += BATCH_SIZE) {
    const batch = postIdArray.slice(i, i + BATCH_SIZE);
    const posts = await Promise.all(
      batch.map(async (postId) => {
        try {
          const durablePost = c.env.DURABLE_POST.getByName(postId);
          return {
            postId,
            post: await durablePost.getPost(),
            error: undefined,
          };
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          return { postId, post: undefined, error: msg };
        }
      }),
    );

    for (const { postId, post, error } of posts) {
      if (error) {
        result.errors.push(`post=${postId} comments: ${error}`);
        continue;
      }
      if (!post) continue;
      for (const comment of post.comments) {
        emitPlatformEvent(dataset, "comment_created", comment.userId, postId);
        result.events.comment_created++;
      }
    }
  }

  return c.json(result);
}
