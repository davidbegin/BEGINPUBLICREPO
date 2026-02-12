import type { Context } from 'hono';
import { followersResponseSchema } from '@real-humans/domain/friends';
import { createAuth } from '../../auth';
import { getFriendSummariesById, mapIdsToFriendSummaries, uniqueInOrder } from './friend-summary';
import { PAGE_SIZE, parseCursor, buildCursor } from './pagination';

export async function handleGetFollowers(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const cursor = parseCursor(c.req.query('cursor'));
  const userStub = c.env.DURABLE_USER.getByName(session.user.id);

  // Fetch one extra row to know if there is a next page
  const rows = await userStub.getFollowersPaginated(cursor, PAGE_SIZE + 1);

  let nextCursor: string | null = null;
  if (rows.length > PAGE_SIZE) {
    rows.pop(); // discard the probe row
    const last = rows[rows.length - 1];
    nextCursor = buildCursor(last.timestamp, last.followerId);
  }

  const ids = uniqueInOrder(rows.map((r) => r.followerId));
  const summariesById = await getFriendSummariesById(c, ids);
  const followers = mapIdsToFriendSummaries(ids, summariesById);

  const payload = { followers, nextCursor };
  const parsed = followersResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }

  return c.json(parsed.data);
}
