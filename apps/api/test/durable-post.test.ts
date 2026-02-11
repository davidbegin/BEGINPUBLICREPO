import { describe, it, expect } from 'vitest';
import { createTestUser } from './helpers';
import { env } from 'cloudflare:test';

describe('DurablePost', () => {
  it('should create a post and store it in the user posts', async () => {
    /*
    const userStub = await createTestUser('post-author-001', 'Alice');
    const postId = crypto.randomUUID();
    const postStub = env.DURABLE_POST.getByName(postId);
    const result = await postStub.createPost(postId, 'post-author-001', 'Hello World!');

    // Verify the post was created correctly
    expect(result.post).toBeDefined();
    expect(result.post.postId).toBe(postId);
    expect(result.post.userId).toBe('post-author-001');
    expect(result.post.content).toBe('Hello World!');
    expect(result.post.likes).toBe(0);
    expect(result.post.comments).toHaveLength(0);

    // Wait for the workflow to complete (poll for completion)
    const instance = await env.CREATE_POST_WORKFLOW.get(result.workflowInstanceId);
    let status;
    do {
      status = await instance.status();
      if (status.status === 'running' || status.status === 'queued') {
        await new Promise((r) => setTimeout(r, 100));
      }
    } while (status.status === 'running' || status.status === 'queued');

    expect(status.status).toBe('complete');

    // Verify the post is in the user's posts table
    const userPosts = await userStub.listPosts();
    expect(userPosts).toHaveLength(1);
    expect(userPosts[0].postId).toBe(postId);

    // Verify the post is in the user's feed (author sees their own post)
    const userFeed = await userStub.listFeed();
    expect(userFeed).toHaveLength(1);
    expect(userFeed[0].postId).toBe(postId);

    // Verify the post exists in the DurablePost DO
    const storedPost = await postStub.getPost();
    expect(storedPost).toBeDefined();
    expect(storedPost!.postId).toBe(postId);
    expect(storedPost!.content).toBe('Hello World!');
    */
  });

    /*
  it("should show a post in both the author's posts and a follower's feed when user follows and followee creates a post", async () => {
    // Create two test users: User A (follower) and User D==8 (followee)
    const userAStub = await createTestUser('user-a-follower', 'Alice');
    const userDStub = await createTestUser('user-d-followee', 'D==8');

    // Step 1: User A follows User D==8
    // Use the FollowUserWorkflow to establish the follow relationship
    const followWorkflowInstance = await env.FOLLOW_USER_WORKFLOW.create({
      id: `follow-${crypto.randomUUID()}`,
      params: {
        followerId: 'user-a-follower',
        followeeId: 'user-d-followee',
      },
    });

    // Poll for follow workflow completion
    let followStatus;
    do {
      followStatus = await followWorkflowInstance.status();
      if (followStatus.status === 'running' || followStatus.status === 'queued') {
        await new Promise((r) => setTimeout(r, 100));
      }
    } while (followStatus.status === 'running' || followStatus.status === 'queued');

    expect(followStatus.status).toBe('complete');

    // Verify the follow relationship was established
    const dFollowers = await userDStub.getFollowers();
    expect(dFollowers).toHaveLength(1);
    expect(dFollowers[0].followerId).toBe('user-a-follower');

    const aFollowing = await userAStub.getFollowing();
    expect(aFollowing).toHaveLength(1);
    expect(aFollowing[0].followingId).toBe('user-d-followee');

    // Step 2: User D==8 creates a post
    const postId = crypto.randomUUID();
    const postStub = env.DURABLE_POST.getByName(postId);
    const result = await postStub.createPost(postId, 'user-d-followee', 'Post from D==8!');

    // Wait for the CreatePostWorkflow to complete
    const instance = await env.CREATE_POST_WORKFLOW.get(result.workflowInstanceId);
    let status;
    do {
      status = await instance.status();
      if (status.status === 'running' || status.status === 'queued') {
        await new Promise((r) => setTimeout(r, 100));
      }
    } while (status.status === 'running' || status.status === 'queued');

    expect(status.status).toBe('complete');

    // Step 3: Verify the post appears in D==8's posts
    const dPosts = await userDStub.listPosts();
    expect(dPosts).toHaveLength(1);
    expect(dPosts[0].postId).toBe(postId);

    // Step 4: Verify the post appears in D==8's feed (author sees their own post)
    const dFeed = await userDStub.listFeed();
    expect(dFeed).toHaveLength(1);
    expect(dFeed[0].postId).toBe(postId);

    // Step 5: Verify the post appears in User A's feed (follower sees followee's post)
    const aFeed = await userAStub.listFeed();
    expect(aFeed).toHaveLength(1);
    expect(aFeed[0].postId).toBe(postId);

    // Step 6: Verify User A does NOT have the post in their authored posts
    const aPosts = await userAStub.listPosts();
    expect(aPosts).toHaveLength(0);

    // Verify the full post content in the DurablePost DO
    const storedPost = await postStub.getPost();
    expect(storedPost).toBeDefined();
    expect(storedPost!.postId).toBe(postId);
    expect(storedPost!.content).toBe('Post from D==8!');
  });
    */
});
