import { drizzle } from "drizzle-orm/d1";
import { user, analyticsBackfill } from "../../db/schema";
import { emitPlatformEvent } from "../../utils/analytics";
import type { AdminContext } from "../../types/admin-context";

/**
 * AE allows ~25 writeDataPoint calls per Worker invocation.
 * We cap at 20 to leave headroom for real-time events from
 * concurrent requests hitting the same isolate.
 */
const MAX_WRITES_PER_REQUEST = 20;

interface BackfillResult {
  processed: number;
  skipped: number;
  remaining: number;
  writes: number;
  events: {
    post_created: number;
    follow: number;
    comment_created: number;
  };
  errors: string[];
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

  const result: BackfillResult = {
    processed: 0,
    skipped: 0,
    remaining: toProcess.length,
    writes: 0,
    events: { post_created: 0, follow: 0, comment_created: 0 },
    errors: [],
  };

  if (toProcess.length === 0) {
    return c.json(result);
  }

  // 2. Process users one at a time, respecting AE write limit
  for (const { id: userId } of toProcess) {
    if (result.writes >= MAX_WRITES_PER_REQUEST) {
      break;
    }

    try {
      const durableUser = c.env.DURABLE_USER.getByName(userId);
      const [storedUser, posts, following] = await Promise.all([
        durableUser.getStoredUser(),
        durableUser.listPosts(),
        durableUser.getFollowing(),
      ]);

      if (!storedUser) {
        result.skipped++;
        result.remaining--;
        await db
          .insert(analyticsBackfill)
          .values({ userId, backfilledAt: new Date().toISOString() })
          .onConflictDoNothing();
        continue;
      }

      // Check if this user's events would exceed the limit
      const eventsNeeded = posts.length + following.length;
      if (
        result.writes + eventsNeeded > MAX_WRITES_PER_REQUEST &&
        result.writes > 0
      ) {
        // This user would bust the limit — stop here, pick them up next run
        break;
      }

      // Emit post events
      for (const post of posts) {
        emitPlatformEvent(dataset, "post_created", userId, post.postId);
        result.events.post_created++;
        result.writes++;
      }

      // Emit follow events
      for (const f of following) {
        emitPlatformEvent(dataset, "follow", userId, f.followingId);
        result.events.follow++;
        result.writes++;
      }

      // Fetch comments for this user's posts inline (avoids separate pass)
      for (const postRef of posts) {
        if (result.writes >= MAX_WRITES_PER_REQUEST) break;
        try {
          const durablePost = c.env.DURABLE_POST.getByName(postRef.postId);
          const post = await durablePost.getPost();
          if (!post) continue;
          for (const comment of post.comments) {
            if (result.writes >= MAX_WRITES_PER_REQUEST) break;
            emitPlatformEvent(
              dataset,
              "comment_created",
              comment.userId,
              postRef.postId,
            );
            result.events.comment_created++;
            result.writes++;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          result.errors.push(`post=${postRef.postId} comments: ${msg}`);
        }
      }

      // Mark user as backfilled
      await db
        .insert(analyticsBackfill)
        .values({ userId, backfilledAt: new Date().toISOString() })
        .onConflictDoNothing();

      result.processed++;
      result.remaining--;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`user=${userId}: ${msg}`);
    }
  }

  return c.json(result);
}
