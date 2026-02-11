import { describe, it, expect } from 'vitest';
import { env } from 'cloudflare:test';
import { waitForFollowWorkflow, waitForUnfollowWorkflow } from './helpers/waitForWorkflow';
import { createTestUser } from "./helpers/createTestUser";

describe('DurableUser', () => {
  it('should create a user and validate it exists', async () => {
    const stub = await createTestUser('test-user-001', 'Alice');
    const stored = await stub.getStoredUser();

    expect(stored).toBeDefined();
    expect(stored!.id).toBe('test-user-001');
    expect(stored!.name).toBe('Alice');
    expect(stored!.email).toBe('alice@test.com');
    expect(stored!.emailVerified).toBe(true);
  });

  it('should allow a user to follow another user', async () => {
    const aliceStub = await createTestUser('alice-id', 'Alice');
    const bobStub = await createTestUser('bob-id', 'Bob');
    const { workflowInstanceId } = await bobStub.followUserByID('alice-id');
    expect(workflowInstanceId).toBeDefined();
    await waitForFollowWorkflow(workflowInstanceId);

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(1);
    expect(aliceFollowers[0].followerId).toBe('bob-id');
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(1);
    expect(bobFollowing[0].followingId).toBe('alice-id');
  });

  it('should be idempotent when following the same user twice', async () => {
    const aliceStub = await createTestUser('alice-idem', 'Alice');
    const bobStub = await createTestUser('bob-idem', 'Bob');
    const firstFollow = await bobStub.followUserByID('alice-idem');
    await waitForFollowWorkflow(firstFollow.workflowInstanceId);
    const secondFollow = await bobStub.followUserByID('alice-idem');
    await waitForFollowWorkflow(secondFollow.workflowInstanceId);

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(1);
    expect(aliceFollowers[0].followerId).toBe('bob-idem');
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(1);
    expect(bobFollowing[0].followingId).toBe('alice-idem');
  });

  it('should allow unfollowing a user', async () => {
    const aliceStub = await createTestUser('alice-unfollow', 'Alice');
    const bobStub = await createTestUser('bob-unfollow', 'Bob');
    const follow = await bobStub.followUserByID('alice-unfollow');
    await waitForFollowWorkflow(follow.workflowInstanceId);

    let aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(1);
    expect(aliceFollowers[0].followerId).toBe('bob-unfollow');
    let bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(1);
    expect(bobFollowing[0].followingId).toBe('alice-unfollow');

    const unfollow = await env.UNFOLLOW_USER_WORKFLOW.create({
      id: 'unfollow-user-bob-unfollow-alice-unfollow',
      params: {
        followerId: 'bob-unfollow',
        followeeId: 'alice-unfollow',
      },
    });
    await waitForUnfollowWorkflow(unfollow.id);

    aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(0);
    bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(0);
  });
});
