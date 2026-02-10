# Workflows Knowledge Base

All workflows use saga-pattern compensation via `cf-workflow-rollback`. Each extends `WorkflowEntrypoint<Env, Params>`.

## Pattern (every workflow)

```
const step = withRollback(workflowStep);
try {
  await step.doWithRollback('name', { run, undo });
  // ... more steps
} catch (error) {
  await step.rollbackAll(error);        // LIFO undo
  throw new NonRetryableError(...);     // prevent infinite retry
}
```

## Step Caching

`step.do` and `step.doWithRollback` results are **cached** by Cloudflare Workflows runtime. Once a step completes, re-invocations replay the cached result — the `run`/`undo` callbacks do not re-execute. DO mutations should still be idempotent (`onConflictDoNothing`) as defense-in-depth.

## Inventory

| Workflow               | Params                       | Triggered by             | Purpose                           |
| ---------------------- | ---------------------------- | ------------------------ | --------------------------------- |
| `CreatePostWorkflow`   | `{ postId, userId }`         | `DurablePost.createPost` | Fan-out post to followers' feeds  |
| `DeletePostWorkflow`   | `{ postId, userId }`         | **No route yet**         | Remove post + fan-out deletion    |
| `FollowUserWorkflow`   | `{ followerId, followeeId }` | **No route yet**         | Bidirectional follow state sync   |
| `UnfollowUserWorkflow` | `{ followerId, followeeId }` | **No route yet**         | Bidirectional unfollow state sync |

## CreatePostWorkflow

1. Register rollback to delete post from `DurablePost`
2. Add post ref to author's `post` + `feed` tables
3. Fetch author's follower IDs
4. Batched fan-out: add post to all followers' `feed` tables (`Promise.all`, 3 retries)

Rollback: reverse all in LIFO order.

## DeletePostWorkflow (inverse of Create)

1. Snapshot post content + fetch follower IDs (for rollback data)
2. Per-follower: remove post from each follower's `feed` (individual durable steps)
3. Remove post from author's `post` + `feed` tables
4. Delete from `DurablePost`

Rollback uses `restorePost` (not `createPost`) to avoid re-triggering `CreatePostWorkflow`.

## FollowUserWorkflow

1. Add A as follower on B's `follower` table (returns `wasInserted`)
2. If already following, short-circuit (no-op)
3. Add B as following on A's `following` table

Conditional rollback: only removes if the row was newly inserted.

## UnfollowUserWorkflow (inverse of Follow)

1. Remove A from B's `follower` table
2. Remove B from A's `following` table

## Anti-Patterns

- **Never use `createPost` in rollback** — use `restorePost`. `createPost` triggers `CREATE_POST_WORKFLOW`, causing infinite loop.
- **Self-follow/unfollow** — `NonRetryableError` guard at top of Follow/Unfollow workflows. Domain invariant, not retryable.
- **Removing saga catch block** — leaves partial state across DOs on failure. Every workflow must `rollbackAll` in catch.
