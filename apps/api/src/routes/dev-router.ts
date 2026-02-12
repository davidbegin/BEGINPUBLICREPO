import { Hono } from 'hono';
import { handleDevSeedAdd } from '../handlers/dev-seed-add';
import { handleDevSeedAttachUser } from '../handlers/dev-seed-attach-user';
import { handleDevSeedListAccounts } from '../handlers/dev-seed-list-accounts';
import { handleDevSeedReset } from '../handlers/dev-seed-reset';
import { handleDevSeed } from '../handlers/dev-seed';
import {
  isLocalhostRequestUrl,
  isRuntimeDevEnabled,
} from '../utils/dev-environment';

export function createDevRouter() {
  const router = new Hono<{ Bindings: Env }>();

  router.use('*', async (c, next) => {
    if (!isLocalhostRequestUrl(c.req.url)) {
      return c.json({ error: 'Not found' }, 404);
    }

    return next();
  });

  router.post('/seed', handleDevSeed);
  router.post('/seed/add', handleDevSeedAdd);
  router.get('/seed/accounts', handleDevSeedListAccounts);
  router.post('/seed/attach-user', handleDevSeedAttachUser);
  router.post('/seed/reset', handleDevSeedReset);

  return router;
}

export function shouldAttachDevRouter(): boolean {
  return isRuntimeDevEnabled();
}
