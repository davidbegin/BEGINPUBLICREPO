import { drizzle } from "drizzle-orm/d1";
import { user } from "../../db/schema";
import { emitPlatformEvent } from "../../utils/analytics";
import type { AdminContext } from "../../types/admin-context";

/**
 * One-off backfill: iterate all D1 users, query each DurableUser for
 * authored posts + following relationships, emit retroactive AE events.
 *
 * Idempotent-ish: AE is append-only so re-running inflates counts.
 * Guard with a flag or only run once.
 */
export async function handleAnalyticsBackfill(c: AdminContext) {
  const db = drizzle(c.env.DB);
  const dataset = c.env.PLATFORM_EVENTS;

  // Fetch all user IDs from D1
  const allUsers = await db.select({ id: user.id }).from(user);

  let totalPosts = 0;
  let totalFollows = 0;
  let usersProcessed = 0;
  let errors = 0;

  // Process users in batches of 10 to avoid overwhelming DO concurrency
  const batchSize = 10;
  for (let i = 0; i < allUsers.length; i += batchSize) {
    const batch = allUsers.slice(i, i + batchSize);

    const results = await Promise.allSettled(
      batch.map(async ({ id: userId }) => {
        const stub = c.env.DURABLE_USER.getByName(userId);

        const [posts, following] = await Promise.all([
          stub.listPosts(),
          stub.getFollowing(),
        ]);

        // Emit post_created for each authored post
        for (const post of posts) {
          emitPlatformEvent(dataset, "post_created", userId, post.postId);
        }

        // Emit follow for each following relationship
        for (const f of following) {
          emitPlatformEvent(dataset, "follow", userId, f.followingId);
        }

        return { posts: posts.length, follows: following.length };
      }),
    );

    for (const result of results) {
      if (result.status === "fulfilled") {
        totalPosts += result.value.posts;
        totalFollows += result.value.follows;
        usersProcessed++;
      } else {
        errors++;
        console.error("Backfill error for user batch:", result.reason);
      }
    }
  }

  return c.json({
    usersProcessed,
    totalPosts,
    totalFollows,
    errors,
    totalUsers: allUsers.length,
  });
}
