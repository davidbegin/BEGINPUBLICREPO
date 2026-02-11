import { describe, it, expect } from 'vitest';
import { createTestUser } from './helpers';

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
    await bobStub.addFollowing('alice-id');

    const aliceFollowing = await aliceStub.getFollowing();
    expect(aliceFollowing).toHaveLength(1);
    expect(aliceFollowing[0].followingId).toBe('bob-id');
    const bobFollowers = await bobStub.getFollowers();
    expect(bobFollowers).toHaveLength(1);
    expect(bobFollowers[0].followerId).toBe('alice-id');

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(0);
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(0);
  });

  it('should be idempotent when following the same user twice', async () => {
    const aliceStub = await createTestUser('alice-idem', 'Alice');
    const bobStub = await createTestUser('bob-idem', 'Bob');
    await bobStub.addFollowing('alice-id');
    await bobStub.addFollowing('alice-id');

    const aliceFollowing = await aliceStub.getFollowing();
    expect(aliceFollowing).toHaveLength(1);
    expect(aliceFollowing[0].followingId).toBe('bob-id');
    const bobFollowers = await bobStub.getFollowers();
    expect(bobFollowers).toHaveLength(1);
    expect(bobFollowers[0].followerId).toBe('alice-id');

    const aliceFollowers = await aliceStub.getFollowers();
    expect(aliceFollowers).toHaveLength(0);
    const bobFollowing = await bobStub.getFollowing();
    expect(bobFollowing).toHaveLength(0);
  });

  it('should allow unfollowing a user', async () => {
    const aliceStub = await createTestUser('alice-unfollow', 'Alice');
    const bobStub = await createTestUser('bob-unfollow', 'Bob');
    await bobStub.addFollowing('alice-id');

    let aliceFollowing = await aliceStub.getFollowing();
    expect(aliceFollowing).toHaveLength(1);
    expect(aliceFollowing[0].followingId).toBe('bob-id');
    let bobFollowers = await bobStub.getFollowers();
    expect(bobFollowers).toHaveLength(1);
    expect(bobFollowers[0].followerId).toBe('alice-id');

    await bobStub.removeFollowing('alice-id');
    aliceFollowing = await aliceStub.getFollowing();
    expect(aliceFollowing).toHaveLength(0);
    bobFollowers = await bobStub.getFollowers();
    expect(bobFollowers).toHaveLength(0);
  });
});
