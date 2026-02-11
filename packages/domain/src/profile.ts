import { z } from 'zod';

export const postCommentSchema = z.object({
  content: z.string(),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
});

export const postSchema = z.object({
  postId: z.string(),
  content: z.string(),
  comments: z.array(postCommentSchema),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
});

export const publicProfileSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  image: z.string().nullable(),
  handle: z.string(),
  followerCount: z.number(),
  followingCount: z.number(),
  viewerIsFollowing: z.boolean(),
});

export const publicProfileResponseSchema = z.object({
  profile: publicProfileSchema,
  posts: z.array(postSchema),
});

export const myProfileStatsSchema = z.object({
  followerCount: z.number(),
  followingCount: z.number(),
});

export type PostComment = z.infer<typeof postCommentSchema>;
export type Post = z.infer<typeof postSchema>;
export type PublicProfile = z.infer<typeof publicProfileSchema>;
export type PublicProfileResponse = z.infer<typeof publicProfileResponseSchema>;
export type MyProfileStatsResponse = z.infer<typeof myProfileStatsSchema>;
