import {
  groupIdParamSchema,
  triggerGroupRecomputeResponseSchema,
} from '@real-humans/domain/groups';
import type { AdminContext } from '../../types/admin-context';
import { getGroupById } from '../../groups/group-db';
import { triggerGroupRecompute } from '../../groups/reconcile-trigger';

export async function handleTriggerGroupRecompute(c: AdminContext) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }
  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }
  if (groupRecord.type !== 'formula') {
    return c.json({ error: 'Only formula groups can be recomputed' }, 400);
  }

  const workflowInstanceId = await triggerGroupRecompute(c.env, groupRecord.id);
  const payload = {
    groupId: groupRecord.id,
    scheduled: true,
    workflowInstanceId,
  };
  const parsedPayload = triggerGroupRecomputeResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data, 202);
}
