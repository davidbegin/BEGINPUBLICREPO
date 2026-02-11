import type { Context } from 'hono';
import { groupIdParamSchema, joinGroupResponseSchema } from '@real-humans/domain/groups';
import { createAuth } from '../../auth';
import { addManualMemberInD1, getGroupById, updateMemberCount } from '../../groups/group-db';

export async function handleJoinOpenGroup(c: Context<{ Bindings: Env }>) {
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
  if (groupRecord.type === 'exclusive') {
    return c.json({ error: 'Exclusive groups require an invitation to join' }, 400);
  }
  if (groupRecord.type !== 'open_invite') {
    return c.json({ error: 'Only open invite groups can be joined directly' }, 400);
  }
  if (groupRecord.status !== 'active') {
    return c.json({ error: 'Group is not active' }, 400);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const inserted = await groupStub.addMember(session.user.id, 'manual');
  if (inserted) {
    await addManualMemberInD1(c.env, groupRecord.id, session.user.id);
    const memberCount = await groupStub.getMemberCount();
    await updateMemberCount(c.env, groupRecord.id, memberCount);
  }

  const payload = {
    joined: inserted,
  };
  const parsedPayload = joinGroupResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
