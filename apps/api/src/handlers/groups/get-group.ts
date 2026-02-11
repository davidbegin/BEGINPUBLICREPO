import type { Context } from 'hono';
import { groupDetailResponseSchema, groupIdParamSchema } from '@real-humans/domain/groups';
import { getGroupById } from '../../groups/group-db';
import { mapGroupRecordToContract } from '../../groups/map-group';

export async function handleGetGroup(c: Context<{ Bindings: Env }>) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }
  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }

  const payload = {
    group: mapGroupRecordToContract(groupRecord),
  };
  const parsedPayload = groupDetailResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
