import type { Context } from 'hono';
import { followingResponseSchema } from '@real-humans/domain/friends';
import { createAuth } from '../../auth';
import { getFriendSummariesById, mapIdsToFriendSummaries, uniqueInOrder } from './friend-summary';
import { PAGE_SIZE, parseCursor, buildCursor } from './pagination';

export async function handleGetFollowing(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const cursor = parseCursor(c.req.query('cursor'));
  const userStub = c.env.DURABLE_USER.getByName(session.user.id);

  const rows = await userStub.getFollowingPaginated(cursor, PAGE_SIZE + 1);

  let nextCursor: string | null = null;
  if (rows.length > PAGE_SIZE) {
    rows.pop();
    const last = rows[rows.length - 1];
    nextCursor = buildCursor(last.timestamp, last.followingId);
  }

  const ids = uniqueInOrder(rows.map((r) => r.followingId));
  const summariesById = await getFriendSummariesById(c, ids);
  const following = mapIdsToFriendSummaries(ids, summariesById);

  const payload = { following, nextCursor };
  const parsed = followingResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }

  return c.json(parsed.data);
}
