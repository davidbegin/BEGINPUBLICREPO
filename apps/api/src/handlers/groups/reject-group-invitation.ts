import type { Context } from 'hono';
import {
  groupIdParamSchema,
  rejectGroupInvitationResponseSchema,
} from '@real-humans/domain/groups';
import { createAuth } from '../../auth';
import { getGroupById } from '../../groups/group-db';

export async function handleRejectGroupInvitation(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }

  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }
  if (groupRecord.type !== 'exclusive') {
    return c.json({ error: 'Only exclusive groups support invitation rejection' }, 400);
  }
  if (groupRecord.status !== 'active') {
    return c.json({ error: 'Group is not active' }, 400);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const rejection = await groupStub.rejectInvitation(session.user.id);
  if (rejection.rejected) {
    const userStub = c.env.DURABLE_USER.getByName(session.user.id);
    await userStub.removePendingGroupInvitation(groupRecord.id);
  }

  const payload = {
    rejected: rejection.rejected,
  };
  const parsedPayload = rejectGroupInvitationResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
