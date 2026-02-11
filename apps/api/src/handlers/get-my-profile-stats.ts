import type { Context } from 'hono';
import { myProfileStatsSchema } from '@real-humans/domain/profile';
import { createAuth } from '../auth';

export async function handleGetMyProfileStats(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const userStub = c.env.DURABLE_USER.getByName(session.user.id);
  const stats = await userStub.getFollowerStats();

  const payload = {
    followerCount: stats.followerCount,
    followingCount: stats.followingCount,
  };

  const parsedPayload = myProfileStatsSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid profile stats response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
