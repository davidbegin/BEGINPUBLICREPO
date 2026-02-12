import { inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import type { FriendListItem } from '@real-humans/domain/friends';
import { xHandleMap } from '../../db/schema';
import { DurableUser } from '../../do/user/durable-user';

export async function getFriendSummariesById(
  c: Context<{ Bindings: Env }>,
  userIds: string[],
): Promise<Record<string, FriendListItem>> {
  const uniqueIds = [...new Set(userIds.map((id) => id.trim()).filter(Boolean))];
  if (uniqueIds.length === 0) {
    return {};
  }

  const storedUsers = await DurableUser.getUsers(c.env, uniqueIds);

  const map: Record<string, FriendListItem> = {};
  for (const storedUser of storedUsers) {
    map[storedUser.id] = {
      userId: storedUser.id,
      name: storedUser.name ?? null,
      handle: null,
      image: storedUser.image ?? null,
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
