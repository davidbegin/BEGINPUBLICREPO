import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

export const healthcheckResponseSchema = z.object({
  ok: z.literal(true),
});

const app = new Hono().get('/healthcheck', (c) => {
  const payload = healthcheckResponseSchema.parse({
    ok: true,
  });

  return c.json(payload);
});

export default app;
