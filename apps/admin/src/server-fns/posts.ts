import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { createAdminApiClient } from './admin-api';

const fetchUserPostsSchema = z.object({
  userId: z.string().min(1),
  page: z.number().optional(),
  limit: z.number().optional(),
});

export const fetchUserPosts = createServerFn({ method: 'GET' })
  .inputValidator(fetchUserPostsSchema)
  .handler(async ({ data }) => {
    const client = createAdminApiClient();

    const res = await client.api.admin.users[':userId'].posts.$get({
      param: { userId: data.userId },
      query: {
        page: String(data.page ?? 1),
        limit: String(data.limit ?? 20),
      },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch user posts');
    }
    return res.json();
  });

const fetchPostSchema = z.object({
  postId: z.string().min(1),
});

export const fetchPost = createServerFn({ method: 'GET' })
  .inputValidator(fetchPostSchema)
  .handler(async ({ data }) => {
    const client = createAdminApiClient();

    const res = await client.api.admin.posts[':postId'].$get({
      param: { postId: data.postId },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch post');
    }
    return res.json();
  });

const deletePostSchema = z.object({
  postId: z.string().min(1),
  userId: z.string().min(1),
});

export const deletePost = createServerFn({ method: 'POST' })
  .inputValidator(deletePostSchema)
  .handler(async ({ data }) => {
    const client = createAdminApiClient();

    const res = await client.api.admin.posts[':postId'].delete.$post({
      param: { postId: data.postId },
      json: { userId: data.userId },
    });
    if (!res.ok) {
      throw new Error('Failed to delete post');
    }
    return res.json();
  });
