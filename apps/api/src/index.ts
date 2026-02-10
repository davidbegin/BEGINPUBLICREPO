import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { createAuth } from './auth';
import { handleCreatePost } from './handlers/create-post';
import { handleListFeedPosts } from './handlers/list-feed-posts';
import { handleListMyPosts } from './handlers/list-my-posts';

export const healthcheckResponseSchema = z.object({
  ok: z.literal(true),
});

function parseOrigins(raw: string | undefined): string[] {
  if (!raw) return ['http://localhost:3000'];
  return raw
    .split(',')
    .map((o) => {
      try {
        return new URL(o.trim()).origin;
      } catch {
        return o.trim();
      }
    })
    .filter(Boolean);
}

const app = new Hono<{ Bindings: Env }>()
  .use('*', async (c, next) => {
    const origins = parseOrigins(c.env.ALLOWED_ORIGINS);
    const handler = cors({
      origin: origins,
      allowHeaders: ['Content-Type', 'Authorization'],
      allowMethods: ['GET', 'HEAD', 'PUT', 'POST', 'DELETE', 'PATCH'],
      credentials: true,
      maxAge: 600,
    });
    return handler(c, next);
  })
  .get('/healthcheck', (c) => {
    const payload = {
      ok: true,
    } satisfies z.infer<typeof healthcheckResponseSchema>;

    return c.json(payload);
  })
  .on(['GET', 'POST'], '/api/auth/**', async (c) => {
    const auth = createAuth(c.env);
    const authResponse = await auth.handler(c.req.raw);

    // Copy CORS headers from Hono's response onto the better-auth response,
    // since handler(c.req.raw) bypasses Hono's middleware pipeline.
    for (const [key, value] of c.res.headers.entries()) {
      if (key.toLowerCase().startsWith('access-control-')) {
        authResponse.headers.set(key, value);
      }
    }

    return authResponse;
  })
  .get('/api/posts/feed', handleListFeedPosts)
  .get('/api/posts/me', handleListMyPosts)
  .post('/api/posts', handleCreatePost);

export default app;
export type AppType = typeof app;
