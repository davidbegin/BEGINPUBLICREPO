import type { Context } from "hono";
import {
  addCommentBodySchema,
  addCommentResponseSchema,
  type AddCommentResponse,
} from "@real-humans/domain/profile";
import { createAuth } from "../auth";
import { emitPlatformEvent } from "../utils/analytics";

export async function handleAddComment(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session?.user) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const postId = c.req.param("postId");
  if (!postId) {
    return c.json({ error: "Invalid postId" }, 400);
  }

  const parsedBody = addCommentBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json(
      { error: "Invalid request body", details: parsedBody.error.flatten() },
      400,
    );
  }

  const stub = c.env.DURABLE_POST.getByName(postId);
  const post = await stub.getPost();
  if (!post) {
    return c.json({ error: "Post not found" }, 404);
  }

  const comment = await stub.addComment(
    session.user.id,
    parsedBody.data.content,
  );
  const payload = {
    comment,
  } satisfies AddCommentResponse;

  const parsedPayload = addCommentResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: "Invalid comment response shape" }, 500);
  }

  emitPlatformEvent(
    c.env.PLATFORM_EVENTS,
    "comment_created",
    session.user.id,
    postId,
  );

  return c.json(parsedPayload.data, 201);
}
