import type { Context } from 'hono';
import { z } from 'zod';
import { createAuth } from '../auth';
import { DurablePost } from '../do/posts/durable-post';
import { DurableUser } from '../do/user/durable-user';

export async function handleCreatePost(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const bodySchema = z.object({
    content: z.string().min(1).max(10_000),
  });

  const parsed = bodySchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return c.json(
      { error: 'Invalid request body', details: parsed.error.flatten() },
      400
    );
  }

  const post = await DurablePost.createPost(
    c.env,
    session.user.id,
    parsed.data.content
  );

  const user = await DurableUser.getUser(c.env, session.user);
  await user.createPost({
    postId: post.postId,
  });

  return c.json(post, 201);
}
