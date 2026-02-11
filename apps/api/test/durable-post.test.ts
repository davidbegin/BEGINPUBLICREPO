import { expect, describe, it } from 'vitest';
import { createTestUser } from './helpers/createTestUser';
import { waitForWorkflow } from './helpers/waitForWorkflow';
import { env } from 'cloudflare:test';

import { DurablePost } from "../src/do/posts/durable-post"

describe('DurablePost', () => {
  it.only('should create a post and store it in the user posts', async () => {
    await createTestUser('post-author-001', 'Alice');
    const { post, workflowInstanceId } = await DurablePost.createPost(env, "post-author-001", "Hello, World!");

    const results = await waitForWorkflow(env.CREATE_POST_WORKFLOW, workflowInstanceId)
    expect(results.status).toEqual("complete")

    const storedPost = await (await env.DURABLE_POST.getByName(post.postId)).getPost()
    expect(storedPost).toEqual(post)
  });

  it("should show a post in both the author's posts and a follower's feed when user follows and followee creates a post", async () => {
    // Create two test users: User A (follower) and User D==8 (followee)
    const userAStub = await createTestUser('user-a-follower', 'Alice');
    const userDStub = await createTestUser('user-d-followee', 'D==8');
    const { workflowInstanceId } = await userAStub.followUserByID("user-d-followee")

    const followRes = await waitForWorkflow(env.FOLLOW_USER_WORKFLOW, workflowInstanceId)
    expect(followRes.status).toBe('complete');

    const dFollowers = await userDStub.getFollowers();
    expect(dFollowers).toHaveLength(1);
    expect(dFollowers[0].followerId).toBe('user-a-follower');

    const aFollowing = await userAStub.getFollowing();
    expect(aFollowing).toHaveLength(1);
    expect(aFollowing[0].followingId).toBe('user-d-followee');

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
});
