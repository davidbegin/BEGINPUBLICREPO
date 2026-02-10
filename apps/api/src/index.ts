import { healthcheckResponseSchema } from 'api-contract';
import { Hono } from 'hono';

const app = new Hono();

app.get('/healthcheck', (c) => {
  const payload = healthcheckResponseSchema.parse({
    ok: true,
  });

  return c.json(payload);
});

export default app;
