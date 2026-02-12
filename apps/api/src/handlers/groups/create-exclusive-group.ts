import type { Context } from 'hono';

const GROUP_CREATION_DISABLED_ERROR = 'User-created groups are temporarily disabled';

export async function handleCreateExclusiveGroup(c: Context<{ Bindings: Env }>) {
  return c.json({ error: GROUP_CREATION_DISABLED_ERROR }, 403);
}
