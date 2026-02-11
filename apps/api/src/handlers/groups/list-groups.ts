import type { Context } from 'hono';
import { listGroupsQuerySchema, listGroupsResponseSchema } from '@real-humans/domain/groups';
import { listGroups } from '../../groups/group-db';
import { mapGroupRecordToContract } from '../../groups/map-group';

export async function handleListGroups(c: Context<{ Bindings: Env }>) {
  const parsedQuery = listGroupsQuerySchema.safeParse(c.req.query());
  if (!parsedQuery.success) {
    return c.json({ error: 'Invalid query params', details: parsedQuery.error.flatten() }, 400);
  }

  const { rows, nextCursor } = await listGroups(
    c.env,
    parsedQuery.data.limit,
    parsedQuery.data.cursor,
  );
  const payload = {
    groups: rows.map(mapGroupRecordToContract),
    nextCursor,
  };
  const parsedPayload = listGroupsResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
