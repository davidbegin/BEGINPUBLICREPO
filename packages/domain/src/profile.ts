import { z } from 'zod';

/** Hard cap on the number of comments allowed per post. */
export const MAX_COMMENTS_PER_POST = 100;

export const commentSchema = z.object({
  commentId: z.string(),
  content: z.string(),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
  userName: z.string().nullable().optional(),
  userHandle: z.string().nullable().optional(),
});

export const postCommentSchema = commentSchema;

export const postSchema = z.object({
  postId: z.string(),
  content: z.string(),
  comments: z.array(commentSchema),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
  userName: z.string().nullable().optional(),
  userHandle: z.string().nullable().optional(),
});

export const addCommentBodySchema = z.object({
  content: z.string().trim().min(1).max(2_000),
});

export const addCommentResponseSchema = z.object({
  comment: commentSchema,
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
export type AddCommentBody = z.infer<typeof addCommentBodySchema>;
export type AddCommentResponse = z.infer<typeof addCommentResponseSchema>;
