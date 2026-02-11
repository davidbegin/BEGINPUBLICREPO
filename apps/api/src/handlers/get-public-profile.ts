import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { Context } from "hono";
import { z } from "zod";
import type { PublicProfileResponse } from "@real-humans/domain/profile";
import {
  postSchema,
  publicProfileResponseSchema,
} from "@real-humans/domain/profile";
import { createAuth } from "../auth";
import { user, xHandleMap } from "../db/schema";
import { emitPlatformEvent } from "../utils/analytics";
import { getUserDisplayById } from "./user-display";

const routeParamsSchema = z.object({
  handle: z
    .string()
    .transform((value) => value.trim().replace(/^@+/, "").toLowerCase())
    .refine((value) => value.length > 0, "Handle is required")
    .refine((value) => /^[a-z0-9_]{1,15}$/.test(value), "Invalid handle"),
});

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
    return c.json({ error: "Invalid handle" }, 400);
  }

  const { handle } = parsedParams.data;
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });
  const foundUser = await findUserByHandle(c, handle);
  if (!foundUser) {
    return c.json({ error: "Profile not found" }, 404);
  }

  const userStub = c.env.DURABLE_USER.getByName(foundUser.id);
  const publicProfileStats = await userStub.getPublicProfileStats(
    session?.user?.id,
  );

  const resolvedPosts = await Promise.all(
    publicProfileStats.postRefs.map(async (postRef) => {
      const stub = c.env.DURABLE_POST.getByName(postRef.postId);
      return stub.getPost();
    }),
  );

  const authorIds = resolvedPosts.flatMap((post) => {
    if (!post) {
      return [];
    }

    return [post.userId, ...post.comments.map((comment) => comment.userId)];
  });
  const userDisplayById = await getUserDisplayById(c, authorIds);

  const posts: PublicProfileResponse["posts"] = [];
  for (const post of resolvedPosts) {
    if (!post) continue;
    const mappedPost = {
      postId: post.postId,
      content: post.content,
      comments: post.comments.map((comment) => ({
        commentId: comment.commentId,
        content: comment.content,
        likes: comment.likes,
        timestamp: comment.timestamp,
        userId: comment.userId,
        userName: userDisplayById[comment.userId]?.userName ?? null,
        userHandle: userDisplayById[comment.userId]?.userHandle ?? null,
      })),
      likes: post.likes,
      timestamp: post.timestamp,
      userId: post.userId,
      userName: userDisplayById[post.userId]?.userName ?? null,
      userHandle: userDisplayById[post.userId]?.userHandle ?? null,
    };
    const parsedPost = postSchema.safeParse(mappedPost);
    if (!parsedPost.success) {
      return c.json({ error: "Invalid post shape" }, 500);
    }
    posts.push(parsedPost.data);
  }

  posts.sort((a, b) => b.timestamp - a.timestamp);
  const viewerId = session?.user?.id ?? null;
  const viewerIsFollowing =
    viewerId !== null &&
    viewerId !== foundUser.id &&
    publicProfileStats.viewerIsFollowing;

  const payload = {
    profile: {
      id: foundUser.id,
      name: foundUser.name,
      image: foundUser.image,
      handle,
      followerCount: publicProfileStats.followerCount,
      followingCount: publicProfileStats.followingCount,
      viewerIsFollowing,
    },
    posts,
  } satisfies PublicProfileResponse;

  const parsedPayload = publicProfileResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: "Invalid profile response shape" }, 500);
  }

  const analyticsActorId = session?.user?.id ?? "anonymous";
  emitPlatformEvent(
    c.env.PLATFORM_EVENTS,
    "profile_viewed",
    analyticsActorId,
    handle,
  );

  return c.json(parsedPayload.data);
}
