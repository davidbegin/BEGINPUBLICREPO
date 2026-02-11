import {
  groupIdParamSchema,
  inviteGroupMemberBodySchema,
  inviteGroupMemberResponseSchema,
} from '@real-humans/domain/groups';
import type { AdminContext } from '../../types/admin-context';
import { getGroupById, listUsersByIds } from '../../groups/group-db';

export async function handleInviteGroupMember(c: AdminContext) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }
  const parsedBody = inviteGroupMemberBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }
  if (groupRecord.type !== 'exclusive') {
    return c.json({ error: 'Invitations are only supported for exclusive groups' }, 400);
  }
  if (groupRecord.status !== 'active') {
    return c.json({ error: 'Group is not active' }, 400);
  }

  const inviteeUsers = await listUsersByIds(c.env, [parsedBody.data.inviteeUserId]);
  if (inviteeUsers.length === 0) {
    return c.json({ error: 'Invitee user not found' }, 404);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  const invitation = await groupStub.inviteMember(
    parsedBody.data.inviteeUserId,
    c.get('cfAccessIdentity').sub,
  );

  const userStub = c.env.DURABLE_USER.getByName(parsedBody.data.inviteeUserId);
  await userStub.upsertPendingGroupInvitation({
    groupId: groupRecord.id,
    groupName: groupRecord.name,
    groupType: groupRecord.type,
    inviterUserId: c.get('cfAccessIdentity').sub,
  });

  const payload = {
    invited: invitation.invited,
    status: invitation.status,
  };
  const parsedPayload = inviteGroupMemberResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
