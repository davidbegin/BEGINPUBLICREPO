import type { Context } from 'hono';
import { unfollowUserBodySchema, unfollowUserResponseSchema } from '@real-humans/domain/follow';
import { createAuth } from '../auth';
import { DurableUser } from '../do/user/durable-user';
import { triggerUserGroupReconcile } from '../groups/reconcile-trigger';

export async function handleUnfollowUser(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedBody = unfollowUserBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const { followeeId } = parsedBody.data;
  if (followeeId === session.user.id) {
    return c.json({ error: 'Cannot unfollow yourself' }, 400);
  }

  const followerUser = await DurableUser.getUser(c.env, session.user);
  const following = await followerUser.getFollowing();
  const currentlyFollowing = following.some((entry) => entry.followingId === followeeId);

  if (!currentlyFollowing) {
    const payload = {
      unfollowed: false,
      workflowInstanceId: null,
    };
    const parsedPayload = unfollowUserResponseSchema.safeParse(payload);
    if (!parsedPayload.success) {
      return c.json({ error: 'Invalid unfollow response shape' }, 500);
    }
    return c.json(parsedPayload.data);
  }

  const unfollowResult = await followerUser.unfollowUserByID(followeeId);
  await Promise.allSettled([
    triggerUserGroupReconcile(c.env, session.user.id),
    triggerUserGroupReconcile(c.env, followeeId),
  ]);
  const payload = {
    unfollowed: true,
    workflowInstanceId: unfollowResult.workflowInstanceId,
  };
  const parsedPayload = unfollowUserResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid unfollow response shape' }, 500);
  }

  return c.json(parsedPayload.data, 202);
}
