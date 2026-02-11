import { eq, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import { z } from 'zod';
import { user, xHandleMap } from '../db/schema';

const routeParamsSchema = z.object({
  handle: z
    .string()
    .transform((value) => value.trim().replace(/^@+/, '').toLowerCase())
    .refine((value) => value.length > 0, 'Handle is required')
    .refine((value) => /^[a-z0-9_]{1,15}$/.test(value), 'Invalid handle'),
});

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

const publicProfileSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  image: z.string().nullable(),
  handle: z.string(),
});

const publicProfileResponseSchema = z.object({
  profile: publicProfileSchema,
  posts: z.array(postSchema),
});

type PublicProfileResponse = z.infer<typeof publicProfileResponseSchema>;

async function findUserByHandle(c: Context<{ Bindings: Env }>, handle: string) {
  const db = drizzle(c.env.DB);
  const byHandleMap = await db
    .select({
      id: user.id,
      name: user.name,
      image: user.image,
      email: user.email,
    })
    .from(xHandleMap)
    .innerJoin(user, eq(user.id, xHandleMap.userId))
    .where(eq(sql`lower(${xHandleMap.handle})`, handle))
    .limit(1);

  return byHandleMap[0] ?? null;
}

export async function handleGetPublicProfile(c: Context<{ Bindings: Env }>) {
  const parsedParams = routeParamsSchema.safeParse(c.req.param());
  if (!parsedParams.success) {
    return c.json({ error: 'Invalid handle' }, 400);
  }

  const { handle } = parsedParams.data;
  const foundUser = await findUserByHandle(c, handle);
  if (!foundUser) {
    return c.json({ error: 'Profile not found' }, 404);
  }

  const userStub = c.env.DURABLE_USER.getByName(foundUser.id);
  const postRefs = await userStub.listPosts();

  const resolvedPosts = await Promise.all(
    postRefs.map(async (postRef) => {
      const stub = c.env.DURABLE_POST.getByName(postRef.postId);
      return stub.getPost();
    }),
  );

  const posts: PublicProfileResponse['posts'] = [];
  for (const post of resolvedPosts) {
    if (!post) continue;
    posts.push({
      postId: post.postId,
      content: post.content,
      comments: post.comments.map((comment) => ({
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
    profile: {
      id: foundUser.id,
      name: foundUser.name,
      image: foundUser.image,
      handle,
    },
    posts,
  } satisfies PublicProfileResponse;

  return c.json(payload);
}
