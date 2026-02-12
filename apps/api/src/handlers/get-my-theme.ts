import type { Context } from 'hono';
import { createAuth } from '../auth';
import { DurableUser } from '../do/user/durable-user';

export async function handleGetMyTheme(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const userStub = await DurableUser.getUser(c.env, session.user);
  const theme = await userStub.getTheme();

  return c.json({ theme });
}
