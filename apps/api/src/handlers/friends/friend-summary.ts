import { eq, inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import type { FriendListItem } from '@real-humans/domain/friends';
import { user, xHandleMap } from '../../db/schema';

export async function getFriendSummariesById(
  c: Context<{ Bindings: Env }>,
  userIds: string[],
): Promise<Record<string, FriendListItem>> {
  const uniqueIds = [...new Set(userIds.map((id) => id.trim()).filter(Boolean))];
  if (uniqueIds.length === 0) {
    return {};
  }

  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      handle: xHandleMap.handle,
      image: user.image,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
    .where(inArray(user.id, uniqueIds));

  const map: Record<string, FriendListItem> = {};
  for (const row of rows) {
    map[row.userId] = {
      userId: row.userId,
      name: row.name,
      handle: row.handle,
      image: row.image,
    };
  }

  return map;
}

export function mapIdsToFriendSummaries(
  userIds: string[],
  summariesById: Record<string, FriendListItem>,
): FriendListItem[] {
  return userIds.map((userId) => {
    const summary = summariesById[userId];
    if (summary) {
      return summary;
    }

    return {
      userId,
      name: null,
      handle: null,
      image: null,
    };
  });
}

export function uniqueInOrder(userIds: string[]): string[] {
  const seen = new Set<string>();
  const next: string[] = [];

  for (const userId of userIds) {
    if (seen.has(userId)) {
      continue;
    }

    seen.add(userId);
    next.push(userId);
  }

  return next;
}
