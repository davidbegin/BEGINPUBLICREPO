import { z } from 'zod';

export const groupTypeSchema = z.enum(['open_invite', 'formula', 'exclusive']);
export const groupStatusSchema = z.enum(['active', 'archived']);
export const groupMemberSourceSchema = z.enum(['manual', 'formula']);
export const invitationStatusSchema = z.enum(['pending', 'accepted', 'rejected']);

export const groupFormulaSourceSchema = z
  .string()
  .trim()
  .min(1)
  .max(5_000)
  .describe(
    'Group formula expression language. Example: followerCount >= 10 && len(lower(name)) >= 3',
  );

export const createOpenGroupBodySchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
});

export const createExclusiveGroupBodySchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
});

export const createFormulaGroupBodySchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().max(500).optional(),
  formula: groupFormulaSourceSchema,
});

export const updateFormulaGroupBodySchema = z.object({
  name: z.string().trim().min(3).max(80).optional(),
  description: z.string().trim().max(500).optional(),
  formula: groupFormulaSourceSchema.optional(),
});

export const listGroupsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  cursor: z.string().optional(),
});

export const groupIdParamSchema = z.object({
  groupId: z.string().min(1),
});

export const groupMemberSchema = z.object({
  userId: z.string(),
  joinedAt: z.number(),
  source: groupMemberSourceSchema,
});

export const inviteGroupMemberBodySchema = z.object({
  inviteeUserId: z.string().min(1),
});

export const groupPotentialMemberSchema = z.object({
  userId: z.string(),
  inviterUserId: z.string(),
  status: invitationStatusSchema,
  createdAt: z.number(),
  updatedAt: z.number(),
  respondedAt: z.number().nullable(),
});

export const userPendingGroupInvitationSchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  groupType: groupTypeSchema,
  inviterUserId: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export const groupSchema = z.object({
  groupId: z.string(),
  type: groupTypeSchema,
  status: groupStatusSchema,
  name: z.string(),
  description: z.string().nullable(),
  ownerUserId: z.string().nullable(),
  formulaVersion: z.number().int().positive().nullable(),
  createdAt: z.number(),
  updatedAt: z.number(),
  memberCount: z.number().int().nonnegative(),
});

export const createGroupResponseSchema = z.object({
  group: groupSchema,
});

export const listGroupsResponseSchema = z.object({
  groups: z.array(groupSchema),
  nextCursor: z.string().nullable(),
});

export const groupDetailResponseSchema = z.object({
  group: groupSchema,
});

export const joinGroupResponseSchema = z.object({
  joined: z.boolean(),
});

export const leaveGroupResponseSchema = z.object({
  left: z.boolean(),
});

export const groupMembersResponseSchema = z.object({
  groupId: z.string(),
  members: z.array(groupMemberSchema),
});

export const groupPotentialMembersResponseSchema = z.object({
  groupId: z.string(),
  potentialMembers: z.array(groupPotentialMemberSchema),
});

export const inviteGroupMemberResponseSchema = z.object({
  invited: z.boolean(),
  status: invitationStatusSchema,
});

export const listMyGroupInvitationsResponseSchema = z.object({
  invitations: z.array(userPendingGroupInvitationSchema),
});

export const acceptGroupInvitationResponseSchema = z.object({
  accepted: z.boolean(),
  joined: z.boolean(),
});

export const rejectGroupInvitationResponseSchema = z.object({
  rejected: z.boolean(),
});

export const triggerGroupRecomputeResponseSchema = z.object({
  groupId: z.string(),
  scheduled: z.boolean(),
  workflowInstanceId: z.string(),
});

export type GroupType = z.infer<typeof groupTypeSchema>;
export type GroupStatus = z.infer<typeof groupStatusSchema>;
export type GroupMemberSource = z.infer<typeof groupMemberSourceSchema>;
export type InvitationStatus = z.infer<typeof invitationStatusSchema>;
export type GroupFormulaSource = z.infer<typeof groupFormulaSourceSchema>;
export type CreateOpenGroupBody = z.infer<typeof createOpenGroupBodySchema>;
export type CreateExclusiveGroupBody = z.infer<typeof createExclusiveGroupBodySchema>;
export type CreateFormulaGroupBody = z.infer<typeof createFormulaGroupBodySchema>;
export type UpdateFormulaGroupBody = z.infer<typeof updateFormulaGroupBodySchema>;
export type ListGroupsQuery = z.infer<typeof listGroupsQuerySchema>;
export type GroupIdParam = z.infer<typeof groupIdParamSchema>;
export type Group = z.infer<typeof groupSchema>;
export type GroupMember = z.infer<typeof groupMemberSchema>;
export type GroupPotentialMember = z.infer<typeof groupPotentialMemberSchema>;
export type UserPendingGroupInvitation = z.infer<typeof userPendingGroupInvitationSchema>;
export type CreateGroupResponse = z.infer<typeof createGroupResponseSchema>;
export type ListGroupsResponse = z.infer<typeof listGroupsResponseSchema>;
export type GroupDetailResponse = z.infer<typeof groupDetailResponseSchema>;
export type JoinGroupResponse = z.infer<typeof joinGroupResponseSchema>;
export type LeaveGroupResponse = z.infer<typeof leaveGroupResponseSchema>;
export type GroupMembersResponse = z.infer<typeof groupMembersResponseSchema>;
export type GroupPotentialMembersResponse = z.infer<typeof groupPotentialMembersResponseSchema>;
export type InviteGroupMemberBody = z.infer<typeof inviteGroupMemberBodySchema>;
export type InviteGroupMemberResponse = z.infer<typeof inviteGroupMemberResponseSchema>;
export type ListMyGroupInvitationsResponse = z.infer<typeof listMyGroupInvitationsResponseSchema>;
export type AcceptGroupInvitationResponse = z.infer<typeof acceptGroupInvitationResponseSchema>;
export type RejectGroupInvitationResponse = z.infer<typeof rejectGroupInvitationResponseSchema>;
export type TriggerGroupRecomputeResponse = z.infer<typeof triggerGroupRecomputeResponseSchema>;
