import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { user } from '../../db/schema';
import type { AdminContext } from '../../types/admin-context';

export async function handleUnbanUser(c: AdminContext) {
  const userId = c.req.param('userId');
  if (!userId) {
    return c.json({ error: 'userId param required' }, 400);
  }

  const db = drizzle(c.env.DB);

  // Verify user exists before updating
  const existing = await db.select({ id: user.id }).from(user).where(eq(user.id, userId)).limit(1);
  if (existing.length === 0) {
    return c.json({ error: 'User not found' }, 404);
  }

  await db.update(user).set({ banned: false }).where(eq(user.id, userId));

  return c.json({ ok: true });
}
