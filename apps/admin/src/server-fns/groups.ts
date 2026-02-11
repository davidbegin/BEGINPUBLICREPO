import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { adminApiFetch, createAdminApiClient, throwApiError } from './admin-api';

const createFormulaGroupSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
  formula: z.string().trim().min(1).max(5_000),
});

const inviteGroupMemberSchema = z.object({
  groupId: z.string().min(1),
  inviteeUserId: z.string().min(1),
});

const invitationStatusSchema = z.enum(['pending', 'accepted', 'rejected']);

const groupPotentialMembersResponseSchema = z.object({
  groupId: z.string(),
  potentialMembers: z.array(
    z.object({
      userId: z.string(),
      inviterUserId: z.string(),
      status: invitationStatusSchema,
      createdAt: z.number(),
      updatedAt: z.number(),
      respondedAt: z.number().nullable(),
    }),
  ),
});

const inviteGroupMemberResponseSchema = z.object({
  invited: z.boolean(),
  status: invitationStatusSchema,
});

export const fetchFormulaGroups = createServerFn({ method: 'GET' }).handler(async () => {
  const client = createAdminApiClient();

  const res = await client.api.admin.groups.formula.$get();
  if (!res.ok) {
    throw new Error('Failed to fetch formula groups');
  }
  return res.json();
});

export const createFormulaGroup = createServerFn({ method: 'POST' })
  .inputValidator(createFormulaGroupSchema)
  .handler(async ({ data }) => {
    const client = createAdminApiClient();

    const res = await client.api.admin.groups.formula.$post({
      json: {
        name: data.name,
        description: data.description,
        formula: data.formula,
      },
    });
    if (!res.ok) {
      return throwApiError(res, 'Failed to create formula group');
    }
    return res.json();
  });

export const fetchGroupInvitations = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ groupId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const client = createAdminApiClient();
    const res = await client.api.admin.groups[':groupId'].invitations.$get({
      param: { groupId: data.groupId },
    });

    if (!res.ok) {
      return throwApiError(res, 'Failed to fetch group invitations');
    }

    const payload: unknown = await res.json();
    return groupPotentialMembersResponseSchema.parse(payload);
  });

export const inviteGroupMember = createServerFn({ method: 'POST' })
  .inputValidator(inviteGroupMemberSchema)
  .handler(async ({ data }) => {
    const res = await adminApiFetch(
      `/api/admin/groups/${encodeURIComponent(data.groupId)}/invitations`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({ inviteeUserId: data.inviteeUserId }),
      },
    );

    if (!res.ok) {
      return throwApiError(res, 'Failed to invite group member');
    }

    const payload: unknown = await res.json();
    return inviteGroupMemberResponseSchema.parse(payload);
  });
