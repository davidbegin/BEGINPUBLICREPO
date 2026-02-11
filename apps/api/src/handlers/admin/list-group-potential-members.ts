import {
  groupIdParamSchema,
  groupPotentialMembersResponseSchema,
} from '@real-humans/domain/groups';
import type { AdminContext } from '../../types/admin-context';
import { getGroupById } from '../../groups/group-db';

export async function handleListGroupPotentialMembers(c: AdminContext) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }

  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }
  if (groupRecord.type !== 'exclusive') {
    return c.json({ error: 'Potential members are only supported for exclusive groups' }, 400);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const potentialMembers = await groupStub.listPotentialMembers(500);

  const payload = {
    groupId: groupRecord.id,
    potentialMembers: potentialMembers.map((member) => ({
      userId: member.userId,
      inviterUserId: member.inviterUserId,
      status: member.status,
      createdAt: member.createdAt ? member.createdAt.getTime() : 0,
      updatedAt: member.updatedAt ? member.updatedAt.getTime() : 0,
      respondedAt: member.respondedAt ? member.respondedAt.getTime() : null,
    })),
  };

  const parsedPayload = groupPotentialMembersResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
