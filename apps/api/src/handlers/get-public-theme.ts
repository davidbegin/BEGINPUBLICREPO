import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import { z } from 'zod';
import { xHandleMap } from '../db/schema';

const routeParamsSchema = z.object({
  handle: z
    .string()
    .transform((value) => value.trim().replace(/^@+/, '').toLowerCase())
    .refine((value) => value.length > 0, 'Handle is required')
    .refine((value) => /^[a-z0-9_-]{1,25}$/.test(value), 'Invalid handle'),
});

export async function handleGetPublicTheme(c: Context<{ Bindings: Env }>) {
  const parsedParams = routeParamsSchema.safeParse(c.req.param());
  if (!parsedParams.success) {
    return c.json({ error: 'Invalid handle' }, 400);
  }

  const { handle } = parsedParams.data;
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({ userId: xHandleMap.userId })
    .from(xHandleMap)
    .where(eq(sql`lower(${xHandleMap.handle})`, handle))
    .limit(1);

  const row = rows[0];
  if (!row) {
    return c.json({ error: 'Profile not found' }, 404);
  }

  const userStub = c.env.DURABLE_USER.getByName(row.userId);
  const theme = await userStub.getTheme();

  return c.json({ theme });
}
