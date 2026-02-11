import {
  WorkflowEntrypoint,
  type WorkflowEvent,
  type WorkflowStep,
} from "cloudflare:workers";
import { NonRetryableError } from "cloudflare:workflows";
import { withRollback } from "cf-workflow-rollback";
import { emitPlatformEvent } from "../utils/analytics";

export type FollowUserParams = {
  /** The user initiating the follow (A follows B) */
  followerId: string;
  /** The user being followed */
  followeeId: string;
};

/**
 * Workflow: synchronize follow state across two DurableUser instances.
 * A follows B:
 *   1. Add A as follower on B's DurableUser
 *   2. Add B as following on A's DurableUser
 * Uses cf-workflow-rollback for saga compensation if either step fails.
 */
export class FollowUserWorkflow extends WorkflowEntrypoint<
  Env,
  FollowUserParams
> {
  async run(
    event: WorkflowEvent<FollowUserParams>,
    workflowStep: WorkflowStep,
  ) {
    const step = withRollback(workflowStep);
    const { followerId, followeeId } = event.payload;

    if (followerId === followeeId) {
      throw new NonRetryableError("cannot follow yourself");
    }

    try {
      // Step 1: Add followerId to followee's follower table
      // Returns whether the row was newly inserted (for conditional rollback)
      await step.doWithRollback("add follower to followee", {
        run: async () => {
          const followeeStub = this.env.DURABLE_USER.getByName(followeeId);
          return followeeStub.insertFollowerUserId(followerId);
        },
        undo: async (_err, wasInserted) => {
          if (!wasInserted) return;
          const followeeStub = this.env.DURABLE_USER.getByName(followeeId);
          await followeeStub.removeFollower(followerId);
        },
      });

      // Step 2: Add followeeId to follower's following table.
      // We run this even when followerInserted is false to heal partial state.
      await step.doWithRollback("add following to follower", {
        run: async () => {
          const followerStub = this.env.DURABLE_USER.getByName(followerId);
          return followerStub.insertFollowingUserId(followeeId);
        },
        undo: async (_err, wasInserted) => {
          if (!wasInserted) return;
          const followerStub = this.env.DURABLE_USER.getByName(followerId);
          await followerStub.removeFollowing(followeeId);
        },
      });
      // Emit analytics event after both sides are written
      emitPlatformEvent(
        this.env.PLATFORM_EVENTS,
        "follow",
        followerId,
        followeeId,
      );
    } catch (error) {
      await step.rollbackAll(error);

      if (error instanceof Error) {
        throw new NonRetryableError(
          `FollowUserWorkflow failed: ${error.message}`,
        );
      }

      throw new NonRetryableError(
        "FollowUserWorkflow failed with unknown error",
      );
    }
  }
}
