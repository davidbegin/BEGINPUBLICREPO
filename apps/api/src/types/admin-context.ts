import type { Context } from 'hono';
import type { CfAccessEnv, CfAccessVariables } from '../middleware/cf-access';

/**
 * Context type for admin route handlers.
 * Includes CF Access middleware's env/variables merged with worker Env bindings.
 */
export type AdminContext = Context<{
  Bindings: Env & CfAccessEnv;
  Variables: CfAccessVariables;
}>;
