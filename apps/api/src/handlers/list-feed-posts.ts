import type { Context } from "hono";
import { z } from "zod";
import { postSchema } from "@real-humans/domain/profile";
import { createAuth } from "../auth";
import { DurableUser } from "../do/user/durable-user";
import { emitPlatformEvent } from "../utils/analytics";
import { getUserDisplayById } from "./user-display";

const listFeedPostsResponseSchema = z.object({
  posts: z.array(postSchema),
});

type PostPayload = z.infer<typeof postSchema>;

export async function handleListFeedPosts(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const user = await DurableUser.getUser(c.env, session.user);
  const feedPostRefs = await user.listFeed();

  const resolvedPosts = await Promise.all(
    feedPostRefs.map(async (postRef) => {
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

  const posts: PostPayload[] = [];
  for (const post of resolvedPosts) {
    if (!post) continue;
    posts.push({
      postId: post.postId,
      content: post.content,
      comments: post.comments.map(
        (comment: PostPayload["comments"][number]) => ({
          commentId: comment.commentId,
          content: comment.content,
          likes: comment.likes,
          timestamp: comment.timestamp,
          userId: comment.userId,
          userName: userDisplayById[comment.userId]?.userName ?? null,
          userHandle: userDisplayById[comment.userId]?.userHandle ?? null,
        }),
      ),
      likes: post.likes,
      timestamp: post.timestamp,
      userId: post.userId,
      userName: userDisplayById[post.userId]?.userName ?? null,
      userHandle: userDisplayById[post.userId]?.userHandle ?? null,
    });
  }
  posts.sort((a, b) => b.timestamp - a.timestamp);

  emitPlatformEvent(
    c.env.PLATFORM_EVENTS,
    "feed_viewed",
    session.user.id,
    "feed",
  );

  const payload = {
    posts,
  } satisfies z.infer<typeof listFeedPostsResponseSchema>;

  return c.json(payload);
}
