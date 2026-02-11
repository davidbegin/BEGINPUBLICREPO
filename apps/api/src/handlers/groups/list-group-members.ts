import type { Context } from 'hono';
import { groupIdParamSchema, groupMembersResponseSchema } from '@real-humans/domain/groups';
import { getGroupById } from '../../groups/group-db';

export async function handleListGroupMembers(c: Context<{ Bindings: Env }>) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }
  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const members = await groupStub.listMembers();

  const payload = {
    groupId: groupRecord.id,
    members: members.map((member) => ({
      userId: member.userId,
      joinedAt: member.joinedAt ? member.joinedAt.getTime() : 0,
      source: member.source,
    })),
  };
  const parsedPayload = groupMembersResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
