import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { withRollback } from "cf-workflow-rollback";
import { emitPlatformEvent } from "../utils/analytics";

export type DeletePostParams = {
  postId: string;
  userId: string;
};

/**
 * Workflow: remove a post and fan-out deletion to all followers' feeds.
 * Inverse of CreatePostWorkflow.
 * Uses cf-workflow-rollback for saga compensation if any step fails.
 */
export class DeletePostWorkflow extends WorkflowEntrypoint<
  Env,
  DeletePostParams
> {
  async run(
    event: WorkflowEvent<DeletePostParams>,
    workflowStep: WorkflowStep,
  ) {
    const step = withRollback(workflowStep);
    const { postId, userId } = event.payload;

    try {
      // Step 1: Snapshot the post for rollback, and fetch followers
      const snapshot = await step.do(
        "snapshot post and followers",
        { retries: { limit: 3, delay: "5 seconds", backoff: "exponential" } },
        async () => {
          const postStub = this.env.DURABLE_POST.getByName(postId);
          const post = await postStub.getPost();

          if (!post) {
            throw new NonRetryableError(`post ${postId} not found`);
          }

          const authorStub = this.env.DURABLE_USER.getByName(userId);
          const followers = await authorStub.getFollowers();

          return {
            post,
            followerIds: followers.map((f) => f.followerId),
          };
        },
      );

      // Step 2: Fan-out removal from each follower's feed — each its own durable step
      for (const followerId of snapshot.followerIds) {
        await step.doWithRollback(`remove post from ${followerId} feed`, {
          run: async () => {
            const userStub = this.env.DURABLE_USER.getByName(followerId);
            await userStub.removeFromFeed(postId);
            return followerId;
          },
          undo: async (_err, targetUserId) => {
            const userStub = this.env.DURABLE_USER.getByName(targetUserId);
            await userStub.addToFeed({ postId });
          },
        });
      }

      // Step 3: Remove post ref from author's posts + feed
      await step.doWithRollback("remove post from author posts and feed", {
        run: async () => {
          const authorStub = this.env.DURABLE_USER.getByName(userId);
          await authorStub.removePost(postId);
          await authorStub.removeFromFeed(postId);
          return postId;
        },
        undo: async () => {
          const authorStub = this.env.DURABLE_USER.getByName(userId);
          await authorStub.createPost({ postId });
          await authorStub.addToFeed({ postId });
        },
      });

      // Step 4: Delete the post from DurablePost
      await step.doWithRollback("delete post from DurablePost", {
        run: async () => {
          const postStub = this.env.DURABLE_POST.getByName(postId);
          await postStub.deletePost();
          return postId;
        },
        undo: async () => {
          const postStub = this.env.DURABLE_POST.getByName(postId);
          await postStub.restorePost(snapshot.post);
        },
      });
      // Emit analytics event after post is fully deleted
      emitPlatformEvent(
        this.env.PLATFORM_EVENTS,
        "post_deleted",
        userId,
        postId,
      );
    } catch (error) {
      await step.rollbackAll(error);

      if (error instanceof Error) {
        throw new NonRetryableError(
          `DeletePostWorkflow failed: ${error.message}`,
        );
      }

      throw new NonRetryableError(
        "DeletePostWorkflow failed with unknown error",
      );
    }
  }
}
