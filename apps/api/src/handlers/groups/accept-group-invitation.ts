import type { Context } from 'hono';
import {
  acceptGroupInvitationResponseSchema,
  groupIdParamSchema,
} from '@real-humans/domain/groups';
import { createAuth } from '../../auth';
import { addManualMemberInD1, getGroupById, updateMemberCount } from '../../groups/group-db';

export async function handleAcceptGroupInvitation(c: Context<{ Bindings: Env }>) {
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
    return c.json({ error: 'Only exclusive groups support invitation acceptance' }, 400);
  }
  if (groupRecord.status !== 'active') {
    return c.json({ error: 'Group is not active' }, 400);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const acceptance = await groupStub.acceptInvitation(session.user.id);
  if (acceptance.accepted) {
    await addManualMemberInD1(c.env, groupRecord.id, session.user.id);
    const memberCount = await groupStub.getMemberCount();
    await updateMemberCount(c.env, groupRecord.id, memberCount);

    const userStub = c.env.DURABLE_USER.getByName(session.user.id);
    await userStub.removePendingGroupInvitation(groupRecord.id);
  }

  const payload = {
    accepted: acceptance.accepted,
    joined: acceptance.joined,
  };
  const parsedPayload = acceptGroupInvitationResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
