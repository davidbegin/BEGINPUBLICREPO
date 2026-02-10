import type { Context } from 'hono';
import { z } from 'zod';
import { createAuth } from '../auth';
import { DurableUser } from '../do/user/durable-user';

const postCommentSchema = z.object({
  content: z.string(),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
});

const postSchema = z.object({
  postId: z.string(),
  content: z.string(),
  comments: z.array(postCommentSchema),
  likes: z.number(),
  timestamp: z.number(),
  userId: z.string(),
});

const listFeedPostsResponseSchema = z.object({
  posts: z.array(postSchema),
});

type PostPayload = z.infer<typeof postSchema>;
type PostCommentPayload = z.infer<typeof postCommentSchema>;

export async function handleListFeedPosts(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const user = await DurableUser.getUser(c.env, session.user);
  const feedPostRefs = await user.listFeed();

  const resolvedPosts = await Promise.all(
    feedPostRefs.map(async (postRef) => {
      const stub = c.env.DURABLE_POST.getByName(postRef.postId);
      return stub.getPost();
    }),
  );

  const posts: PostPayload[] = [];
  for (const post of resolvedPosts) {
    if (!post) continue;
    posts.push({
      postId: post.postId,
      content: post.content,
      comments: post.comments.map((comment: PostCommentPayload) => ({
        content: comment.content,
        likes: comment.likes,
        timestamp: comment.timestamp,
        userId: comment.userId,
      })),
      likes: post.likes,
      timestamp: post.timestamp,
      userId: post.userId,
    });
  }
  posts.sort((a, b) => b.timestamp - a.timestamp);

  const payload = {
    posts,
  } satisfies z.infer<typeof listFeedPostsResponseSchema>;

  return c.json(payload);
}
