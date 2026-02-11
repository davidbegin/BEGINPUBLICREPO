import { z } from 'zod';

export const followUserBodySchema = z.object({
  followeeId: z.string().min(1),
});

export const followUserResponseSchema = z.object({
  followed: z.boolean(),
  workflowInstanceId: z.string().nullable(),
});

export const unfollowUserBodySchema = z.object({
  followeeId: z.string().min(1),
});

export const unfollowUserResponseSchema = z.object({
  unfollowed: z.boolean(),
  workflowInstanceId: z.string().nullable(),
});

export type FollowUserBody = z.infer<typeof followUserBodySchema>;
export type FollowUserResponse = z.infer<typeof followUserResponseSchema>;
export type UnfollowUserBody = z.infer<typeof unfollowUserBodySchema>;
export type UnfollowUserResponse = z.infer<typeof unfollowUserResponseSchema>;
