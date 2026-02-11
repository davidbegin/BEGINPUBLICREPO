import { describe, it, expect } from 'vitest';
import { waitForFollowWorkflow, waitForUnfollowWorkflow } from './helpers/waitForWorkflow';
import { createTestUser } from './helpers/createTestUser';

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

  it('should enforce a 5 second posting cooldown and persist lastPostTime on user', async () => {
    const stub = await createTestUser('cooldown-user', 'Cooldown User');

    const firstReservation = await stub.reservePostCooldown();
    expect(firstReservation.allowed).toBe(true);
    expect(firstReservation.lastPostTime).not.toBeNull();

    const storedAfterFirstPost = await stub.getStoredUser();
    expect(storedAfterFirstPost?.lastPostTime).toBe(firstReservation.lastPostTime);

    const secondReservation = await stub.reservePostCooldown();
    expect(secondReservation.allowed).toBe(false);
    expect(secondReservation.retryAfterMs).toBeGreaterThan(0);
    expect(secondReservation.lastPostTime).toBe(firstReservation.lastPostTime);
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

    const unfollow = await bobStub.unfollowUserByID('alice-unfollow');
    await waitForUnfollowWorkflow(unfollow.workflowInstanceId);

    aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(0);
    bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(0);
  });

  it('should be idempotent when unfollowing the same user twice', async () => {
    const aliceStub = await createTestUser('alice-unfollow-idem', 'Alice');
    const bobStub = await createTestUser('bob-unfollow-idem', 'Bob');

    const follow = await bobStub.followUserByID('alice-unfollow-idem');
    await waitForFollowWorkflow(follow.workflowInstanceId);

    const firstUnfollow = await bobStub.unfollowUserByID('alice-unfollow-idem');
    await waitForUnfollowWorkflow(firstUnfollow.workflowInstanceId);
    const secondUnfollow = await bobStub.unfollowUserByID('alice-unfollow-idem');
    await waitForUnfollowWorkflow(secondUnfollow.workflowInstanceId);

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(0);
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(0);
  });

  it('should allow following again after unfollow', async () => {
    const aliceStub = await createTestUser('alice-refollow', 'Alice');
    const bobStub = await createTestUser('bob-refollow', 'Bob');

    const firstFollow = await bobStub.followUserByID('alice-refollow');
    await waitForFollowWorkflow(firstFollow.workflowInstanceId);
    const unfollow = await bobStub.unfollowUserByID('alice-refollow');
    await waitForUnfollowWorkflow(unfollow.workflowInstanceId);
    const secondFollow = await bobStub.followUserByID('alice-refollow');
    await waitForFollowWorkflow(secondFollow.workflowInstanceId);

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(1);
    expect(aliceFollowers[0].followerId).toBe('bob-refollow');
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(1);
    expect(bobFollowing[0].followingId).toBe('alice-refollow');
  });

  it('should heal partial follow state when only follower edge exists', async () => {
    await createTestUser('alice-heal', 'Alice');
    const bobStub = await createTestUser('bob-heal', 'Bob');

    const firstFollow = await bobStub.followUserByID('alice-heal');
    await waitForFollowWorkflow(firstFollow.workflowInstanceId);
    await bobStub.removeFollowing('alice-heal');
    expect(await bobStub.getFollowing()).toHaveLength(0);

    const follow = await bobStub.followUserByID('alice-heal');
    await waitForFollowWorkflow(follow.workflowInstanceId);

    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(1);
    expect(bobFollowing[0].followingId).toBe('alice-heal');
  });

  it('stores and clears pending group invitation index rows', async () => {
    const userStub = await createTestUser('invited-user', 'Invited User');

    await userStub.upsertPendingGroupInvitation({
      groupId: 'group-001',
      groupName: 'Exclusive Friends',
      groupType: 'exclusive',
      inviterUserId: 'admin-001',
    });
    await userStub.upsertPendingGroupInvitation({
      groupId: 'group-001',
      groupName: 'Exclusive Friends v2',
      groupType: 'exclusive',
      inviterUserId: 'admin-002',
    });

    const invitations = await userStub.listPendingGroupInvitations();
    expect(invitations).toHaveLength(1);
    expect(invitations[0].groupId).toBe('group-001');
    expect(invitations[0].groupName).toBe('Exclusive Friends v2');
    expect(invitations[0].inviterUserId).toBe('admin-002');

    expect(await userStub.removePendingGroupInvitation('group-001')).toBe(true);
    expect(await userStub.removePendingGroupInvitation('group-001')).toBe(false);
    expect(await userStub.listPendingGroupInvitations()).toHaveLength(0);
  });
});
