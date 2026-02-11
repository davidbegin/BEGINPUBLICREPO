import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { withRollback } from "cf-workflow-rollback";
import { emitPlatformEvent } from "../utils/analytics";

export type UnfollowUserParams = {
  /** The user initiating the unfollow (A unfollows B) */
  followerId: string;
  /** The user being unfollowed */
  followeeId: string;
};

/**
 * Workflow: remove follow state across two DurableUser instances.
 * A unfollows B:
 *   1. Remove A from B's follower table
 *   2. Remove B from A's following table
 * Inverse of FollowUserWorkflow.
 * Uses cf-workflow-rollback for saga compensation if either step fails.
 */
export class UnfollowUserWorkflow extends WorkflowEntrypoint<
  Env,
  UnfollowUserParams
> {
  async run(
    event: WorkflowEvent<UnfollowUserParams>,
    workflowStep: WorkflowStep,
  ) {
    const step = withRollback(workflowStep);
    const { followerId, followeeId } = event.payload;

    if (followerId === followeeId) {
      throw new NonRetryableError("cannot unfollow yourself");
    }

    try {
      // Step 1: Remove followerId from followee's follower table
      await step.doWithRollback("remove follower from followee", {
        run: async () => {
          const followeeStub = this.env.DURABLE_USER.getByName(followeeId);
          return followeeStub.removeFollower(followerId);
        },
        undo: async (_err, wasRemoved) => {
          if (!wasRemoved) return;
          const followeeStub = this.env.DURABLE_USER.getByName(followeeId);
          await followeeStub.insertFollowerUserId(followerId);
        },
      });

      // Step 2: Remove followeeId from follower's following table
      await step.doWithRollback("remove following from follower", {
        run: async () => {
          const followerStub = this.env.DURABLE_USER.getByName(followerId);
          return followerStub.removeFollowing(followeeId);
        },
        undo: async (_err, wasRemoved) => {
          if (!wasRemoved) return;
          const followerStub = this.env.DURABLE_USER.getByName(followerId);
          await followerStub.insertFollowingUserId(followeeId);
        },
      });
      // Emit analytics event after both sides are removed
      emitPlatformEvent(
        this.env.PLATFORM_EVENTS,
        "unfollow",
        followerId,
        followeeId,
      );
    } catch (error) {
      await step.rollbackAll(error);

      if (error instanceof Error) {
        throw new NonRetryableError(
          `UnfollowUserWorkflow failed: ${error.message}`,
        );
      }

      throw new NonRetryableError(
        "UnfollowUserWorkflow failed with unknown error",
      );
    }
  }
}
