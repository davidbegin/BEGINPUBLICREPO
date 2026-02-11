import { Hono } from 'hono';
import { handleDevSeed } from '../handlers/dev-seed';
import {
  isDevEnvironment,
  isLocalhostRequestUrl,
  isRuntimeDevEnabled,
} from '../utils/dev-environment';

export function createDevRouter() {
  const router = new Hono<{ Bindings: Env }>();

  router.use('*', async (c, next) => {
    // Protect all /api/dev routes from accidental non-local usage.
    if (!isDevEnvironment(c.env) || !isLocalhostRequestUrl(c.req.url)) {
      return c.json({ error: 'Not found' }, 404);
    }

    return next();
  });

  router.post('/seed', handleDevSeed);

  return router;
}

export function shouldAttachDevRouter(): boolean {
  return isRuntimeDevEnabled();
}
