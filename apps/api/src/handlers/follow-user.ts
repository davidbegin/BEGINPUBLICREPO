import type { Context } from 'hono';
import { followUserBodySchema, followUserResponseSchema } from '@real-humans/domain/follow';
import { createAuth } from '../auth';
import { DurableUser } from '../do/user/durable-user';
import { triggerUserGroupReconcile } from '../groups/reconcile-trigger';

export async function handleFollowUser(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedBody = followUserBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const { followeeId } = parsedBody.data;
  if (followeeId === session.user.id) {
    return c.json({ error: 'Cannot follow yourself' }, 400);
  }

  const followerUser = await DurableUser.getUser(c.env, session.user);
  const following = await followerUser.getFollowing();
  const alreadyFollowing = following.some((entry) => entry.followingId === followeeId);

  if (alreadyFollowing) {
    const payload = {
      followed: false,
      workflowInstanceId: null,
    };
    const parsedPayload = followUserResponseSchema.safeParse(payload);
    if (!parsedPayload.success) {
      return c.json({ error: 'Invalid follow response shape' }, 500);
    }
    return c.json(parsedPayload.data);
  }

  const followResult = await followerUser.followUserByID(followeeId);
  await Promise.allSettled([
    triggerUserGroupReconcile(c.env, session.user.id),
    triggerUserGroupReconcile(c.env, followeeId),
  ]);
  const payload = {
    followed: true,
    workflowInstanceId: followResult.workflowInstanceId,
  };
  const parsedPayload = followUserResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid follow response shape' }, 500);
  }

  return c.json(parsedPayload.data, 202);
}
