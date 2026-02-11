import type { Context } from 'hono';
import { listMyGroupInvitationsResponseSchema } from '@real-humans/domain/groups';
import { createAuth } from '../../auth';

export async function handleListMyGroupInvitations(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const userStub = c.env.DURABLE_USER.getByName(session.user.id);
  const invitations = await userStub.listPendingGroupInvitations();

  const payload = {
    invitations: invitations.map((invitation) => ({
      groupId: invitation.groupId,
      groupName: invitation.groupName,
      groupType: invitation.groupType,
      inviterUserId: invitation.inviterUserId,
      createdAt: invitation.createdAt ? invitation.createdAt.getTime() : 0,
      updatedAt: invitation.updatedAt ? invitation.updatedAt.getTime() : 0,
    })),
  };
  const parsedPayload = listMyGroupInvitationsResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
