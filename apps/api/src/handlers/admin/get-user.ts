import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { user, xHandleMap } from "../../db/schema";
import type { AdminContext } from "../../types/admin-context";

export async function handleGetUser(c: AdminContext) {
  const userId = c.req.param("userId");
  if (!userId) {
    return c.json({ error: "userId param required" }, 400);
  }

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      banned: user.banned,
      createdAt: user.createdAt,
      handle: xHandleMap.handle,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
    .where(eq(user.id, userId))
    .limit(1);
  const row = rows[0];

  if (!row) {
    return c.json({ error: "User not found" }, 404);
  }

  // Fetch stats from DurableUser
  const durableUser = c.env.DURABLE_USER.getByName(userId);
  const [posts, followerStats] = await Promise.all([
    durableUser.listPosts(),
    durableUser.getFollowerStats(),
  ]);

  return c.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      image: row.image,
      banned: row.banned,
      handle: row.handle,
      createdAt: row.createdAt ? row.createdAt.getTime() : 0,
    },
    stats: {
      postCount: posts.length,
      followerCount: followerStats.followerCount,
      followingCount: followerStats.followingCount,
    },
  });
}
