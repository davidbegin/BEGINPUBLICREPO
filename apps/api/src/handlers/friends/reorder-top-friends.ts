import type { Context } from 'hono';
import {
  reorderTopFriendsBodySchema,
  updateTopFriendsResponseSchema,
  type UpdateTopFriendsResponse,
} from '@real-humans/domain/friends';
import { createAuth } from '../../auth';
import { buildFriendsOverview } from './get-friends-overview';

export async function handleReorderTopFriends(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedBody = reorderTopFriendsBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const userStub = c.env.DURABLE_USER.getByName(session.user.id);
  const result = await userStub.reorderTopFriends(parsedBody.data.userIds);
  if (!result.ok) {
    if (result.error === 'invalid_rank_count') {
      return c.json({ error: 'Top friend order count does not match current list' }, 400);
    }

    if (result.error === 'duplicate_user_ids') {
      return c.json({ error: 'Top friend order contains duplicate users' }, 400);
    }

    return c.json({ error: 'Top friend order contains unknown users' }, 400);
  }

  const overview = await buildFriendsOverview(c, session.user.id);
  const payload = {
    topFriends: overview.topFriends,
  } satisfies UpdateTopFriendsResponse;

  const parsedPayload = updateTopFriendsResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid top friends response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
