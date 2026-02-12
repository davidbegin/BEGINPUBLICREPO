import { z } from 'zod';

export const topFriendSchema = z.object({
  rank: z.number().int().min(1).max(4),
  userId: z.string().min(1),
});

export const friendListItemSchema = z.object({
  userId: z.string().min(1),
  name: z.string().nullable(),
  handle: z.string().nullable(),
  image: z.string().nullable(),
});

export const topFriendListItemSchema = topFriendSchema.extend({
  name: z.string().nullable(),
  handle: z.string().nullable(),
  image: z.string().nullable(),
});

export const friendsOverviewResponseSchema = z.object({
  topFriends: z.array(topFriendListItemSchema),
});

export const addTopFriendBodySchema = z.object({
  userId: z.string().trim().min(1),
});

export const removeTopFriendBodySchema = z.object({
  userId: z.string().trim().min(1),
});

export const reorderTopFriendsBodySchema = z.object({
  userIds: z.array(z.string().trim().min(1)).max(4),
});

export const updateTopFriendsResponseSchema = z.object({
  topFriends: z.array(topFriendListItemSchema),
});

export type TopFriend = z.infer<typeof topFriendSchema>;
export type FriendListItem = z.infer<typeof friendListItemSchema>;
export type TopFriendListItem = z.infer<typeof topFriendListItemSchema>;
export type FriendsOverviewResponse = z.infer<typeof friendsOverviewResponseSchema>;
export type AddTopFriendBody = z.infer<typeof addTopFriendBodySchema>;
export type RemoveTopFriendBody = z.infer<typeof removeTopFriendBodySchema>;
export type ReorderTopFriendsBody = z.infer<typeof reorderTopFriendsBodySchema>;
export type UpdateTopFriendsResponse = z.infer<typeof updateTopFriendsResponseSchema>;

export const paginatedFriendListSchema = z.object({
  nextCursor: z.string().nullable(),
});

export const followersResponseSchema = paginatedFriendListSchema.extend({
  followers: z.array(friendListItemSchema),
});

export type FollowersResponse = z.infer<typeof followersResponseSchema>;

export const followingResponseSchema = paginatedFriendListSchema.extend({
  following: z.array(friendListItemSchema),
});

export type FollowingResponse = z.infer<typeof followingResponseSchema>;
