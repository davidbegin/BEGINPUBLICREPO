import { Hono } from 'hono';
import { z } from 'zod';

export const healthcheckResponseSchema = z.object({
  ok: z.literal(true),
});

const app = new Hono().get('/healthcheck', (c) => {
  const payload = {
    ok: true,
  } satisfies z.infer<typeof healthcheckResponseSchema>;

  return c.json(payload);
});

export default app;
export type AppType = typeof app;
