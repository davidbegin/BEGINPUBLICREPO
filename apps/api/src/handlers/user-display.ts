import { eq, inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import { user, xHandleMap } from '../db/schema';

export type UserDisplay = {
  userName: string | null;
  userHandle: string | null;
};

export async function getUserDisplayById(
  c: Context<{ Bindings: Env }>,
  userIds: string[],
): Promise<Record<string, UserDisplay>> {
  const uniqueUserIds = [...new Set(userIds.map((userId) => userId.trim()).filter(Boolean))];
  if (uniqueUserIds.length === 0) {
    return {};
  }

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: user.id,
      userName: user.name,
      userHandle: xHandleMap.handle,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
    .where(inArray(user.id, uniqueUserIds));

  const usersById: Record<string, UserDisplay> = {};
  for (const row of rows) {
    usersById[row.id] = {
      userName: row.userName,
      userHandle: row.userHandle,
    };
  }

  return usersById;
}
