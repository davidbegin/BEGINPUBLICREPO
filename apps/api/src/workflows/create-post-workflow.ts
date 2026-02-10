import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { NonRetryableError } from 'cloudflare:workflows';
import { withRollback } from 'cf-workflow-rollback';

export type CreatePostParams = {
  postId: string;
  userId: string;
};

/**
 * Workflow: fan-out a post reference to the author's followers' feeds.
 * Invoked by DurablePost after creating the post locally.
 * Uses cf-workflow-rollback for saga compensation if any step fails.
 */
export class CreatePostWorkflow extends WorkflowEntrypoint<Env, CreatePostParams> {
  async run(event: WorkflowEvent<CreatePostParams>, workflowStep: WorkflowStep) {
    const step = withRollback(workflowStep);
    const { postId, userId } = event.payload;

    try {
      // Step 1: Register rollback to delete the post (created by DurablePost before workflow)
      await step.doWithRollback('register post rollback', {
        run: async () => postId,
        undo: async () => {
          const stub = this.env.DURABLE_POST.getByName(postId);
          await stub.deletePost();
        },
      });

      // Step 2: Add post ref to the author's post table + feed (with rollback)
      await step.doWithRollback('add post to author posts and feed', {
        run: async () => {
          const authorStub = this.env.DURABLE_USER.getByName(userId);
          await authorStub.createPost({ postId });
          await authorStub.addToFeed({ postId });
        },
        undo: async () => {
          const authorStub = this.env.DURABLE_USER.getByName(userId);
          await authorStub.removePost(postId);
          await authorStub.removeFromFeed(postId);
        },
      });

      // Step 3: Fetch follower IDs from author's DurableUser
      const followerIds = await step.do(
        'fetch followers for fan-out',
        { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
        async () => {
          const authorStub = this.env.DURABLE_USER.getByName(userId);
          const followers = await authorStub.getFollowers();
          return followers.map((f) => f.followerId);
        },
      );

      // Step 4: Fan-out post to each follower's feed — each its own durable step
      for (const followerId of followerIds) {
        await step.doWithRollback(`fan-out to ${followerId}`, {
          run: async () => {
            const userStub = this.env.DURABLE_USER.getByName(followerId);
            await userStub.addToFeed({ postId });
            return followerId;
          },
          undo: async (_err, targetUserId) => {
            const userStub = this.env.DURABLE_USER.getByName(targetUserId);
            await userStub.removeFromFeed(postId);
          },
        });
      }
    } catch (error) {
      // Rollback all successful steps in LIFO order
      await step.rollbackAll(error);

      if (error instanceof Error) {
        throw new NonRetryableError(`CreatePostWorkflow failed: ${error.message}`);
      }

      throw new NonRetryableError('CreatePostWorkflow failed with unknown error');
    }
  }
}
