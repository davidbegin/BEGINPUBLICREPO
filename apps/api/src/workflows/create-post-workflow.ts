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

      // Step 4: Fan-out post to all followers' feeds in one step
      await step.doWithRollback(
        'fan-out to all followers',
        {
          run: async () => {
            await Promise.all(
              followerIds.map((followerId) => {
                const userStub = this.env.DURABLE_USER.getByName(followerId);
                return userStub.addToFeed({ postId });
              }),
            );
            return followerIds;
          },
          undo: async (_err, deliveredFollowerIds) => {
            await Promise.all(
              deliveredFollowerIds.map((followerId) => {
                const userStub = this.env.DURABLE_USER.getByName(followerId);
                return userStub.removeFromFeed(postId);
              }),
            );
          },
        },
        { retries: { limit: 3, delay: '5 seconds', backoff: 'exponential' } },
      );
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
