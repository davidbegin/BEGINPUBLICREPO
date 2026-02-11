import type { Context } from 'hono';
import { groupIdParamSchema, leaveGroupResponseSchema } from '@real-humans/domain/groups';
import { createAuth } from '../../auth';
import { getGroupById, removeMemberInD1, updateMemberCount } from '../../groups/group-db';

export async function handleLeaveGroup(c: Context<{ Bindings: Env }>) {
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

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const removed = await groupStub.removeMember(session.user.id);
  if (removed) {
    await removeMemberInD1(c.env, groupRecord.id, session.user.id);
    const memberCount = await groupStub.getMemberCount();
    await updateMemberCount(c.env, groupRecord.id, memberCount);
  }

  const payload = {
    left: removed,
  };
  const parsedPayload = leaveGroupResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
