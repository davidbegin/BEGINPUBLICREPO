import type { Context } from 'hono';
import {
  addTopFriendBodySchema,
  updateTopFriendsResponseSchema,
  type UpdateTopFriendsResponse,
} from '@real-humans/domain/friends';
import { createAuth } from '../../auth';
import { buildFriendsOverview } from './get-friends-overview';

export async function handleAddTopFriend(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedBody = addTopFriendBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const userStub = c.env.DURABLE_USER.getByName(session.user.id);
  const result = await userStub.addTopFriend(parsedBody.data.userId);
  if (!result.ok) {
    if (result.error === 'already_top_friend') {
      return c.json({ error: 'User is already a top friend' }, 409);
    }

    if (result.error === 'top_friends_list_full') {
      return c.json({ error: 'Top friends list is full' }, 409);
    }

    if (result.error === 'cannot_add_self') {
      return c.json({ error: 'Cannot add yourself as a top friend' }, 400);
    }

    return c.json({ error: 'Top friends can only include mutual followers' }, 400);
  }

  const overview = await buildFriendsOverview(c, session.user.id);
  const payload = {
    topFriends: overview.topFriends,
  } satisfies UpdateTopFriendsResponse;

  const parsedPayload = updateTopFriendsResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid top friends response shape' }, 500);
  }

  return c.json(parsedPayload.data, 201);
}
