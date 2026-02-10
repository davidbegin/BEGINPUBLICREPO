import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';

type Bindings = {
  ALLOWED_ORIGINS?: string;
};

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

const app = new Hono<{ Bindings: Bindings }>()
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
  });

export default app;
export type AppType = typeof app;
