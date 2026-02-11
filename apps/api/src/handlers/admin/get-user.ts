import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { user } from '../../db/schema';
import type { AdminContext } from '../../types/admin-context';

export async function handleGetUser(c: AdminContext) {
  const userId = c.req.param('userId');
  if (!userId) {
    return c.json({ error: 'userId param required' }, 400);
  }

  const db = drizzle(c.env.DB);
  const rows = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  const row = rows[0];

  if (!row) {
    return c.json({ error: 'User not found' }, 404);
  }

  // Fetch stats from DurableUser
  const durableUser = c.env.DURABLE_USER.getByName(userId);
  const [posts, followers, following] = await Promise.all([
    durableUser.listPosts(),
    durableUser.getFollowers(),
    durableUser.getFollowing(),
  ]);

  return c.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      image: row.image,
      banned: row.banned,
      createdAt: row.createdAt ? row.createdAt.getTime() : 0,
    },
    stats: {
      postCount: posts.length,
      followerCount: followers.length,
      followingCount: following.length,
    },
  });
}
