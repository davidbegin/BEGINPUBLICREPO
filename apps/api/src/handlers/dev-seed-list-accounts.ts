import type { Context } from 'hono';
import {
  devSeedListAccountsQuerySchema,
  devSeedListAccountsResponseSchema,
  type DevSeedListAccountsResponse,
} from '../dev/seed-contract';
import { listUsersWithStats } from '../dev/seed-runtime';

export async function handleDevSeedListAccounts(c: Context<{ Bindings: Env }>) {
  const parsedQuery = devSeedListAccountsQuerySchema.safeParse(c.req.query());
  if (!parsedQuery.success) {
    return c.json({ error: 'Invalid query parameters', details: parsedQuery.error.flatten() }, 400);
  }

  const { limit, offset } = parsedQuery.data;
  const result = await listUsersWithStats(c.env, limit, offset);

  const payload = {
    ok: true,
    paging: {
      limit,
      offset,
      total: result.total,
    },
    accounts: result.accounts,
  } satisfies DevSeedListAccountsResponse;

  const parsedPayload = devSeedListAccountsResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid seed account list response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
