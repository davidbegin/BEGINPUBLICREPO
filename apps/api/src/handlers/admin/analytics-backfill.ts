import { drizzle } from "drizzle-orm/d1";
import { user, analyticsBackfill } from "../../db/schema";
import { emitPlatformEvent } from "../../utils/analytics";
import type { AdminContext } from "../../types/admin-context";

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

  // Collect postIds for deduped comment backfill
  const allPostIds = new Set<string>();

  // 2. Process each user: posts + follows
  for (const { id: userId } of toProcess) {
    try {
      const durableUser = c.env.DURABLE_USER.getByName(userId);
      const storedUser = await durableUser.getStoredUser();

      if (!storedUser) {
        result.skipped++;
        // Mark as backfilled to avoid re-checking
        await db
          .insert(analyticsBackfill)
          .values({ userId, backfilledAt: new Date().toISOString() })
          .onConflictDoNothing();
        continue;
      }

      // Posts
      const posts = await durableUser.listPosts();
      for (const post of posts) {
        emitPlatformEvent(dataset, "post_created", userId, post.postId);
        result.events.post_created++;
        allPostIds.add(post.postId);
      }

      // Follows
      const following = await durableUser.getFollowing();
      for (const f of following) {
        emitPlatformEvent(dataset, "follow", userId, f.followingId);
        result.events.follow++;
      }

      // Mark user as backfilled
      await db
        .insert(analyticsBackfill)
        .values({ userId, backfilledAt: new Date().toISOString() })
        .onConflictDoNothing();

      result.processed++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`user=${userId}: ${msg}`);
    }
  }

  // 3. Comments: fetch each unique post, emit per comment
  for (const postId of allPostIds) {
    try {
      const durablePost = c.env.DURABLE_POST.getByName(postId);
      const post = await durablePost.getPost();
      if (!post) continue;

      for (const comment of post.comments) {
        emitPlatformEvent(dataset, "comment_created", comment.userId, postId);
        result.events.comment_created++;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`post=${postId} comments: ${msg}`);
    }
  }

  return c.json(result);
}
