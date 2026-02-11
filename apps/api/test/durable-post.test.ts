import { expect, describe, it } from 'vitest';
import { createTestUser } from './helpers/createTestUser';
import { waitForWorkflow } from './helpers/waitForWorkflow';
import { env } from 'cloudflare:test';

import { DurablePost } from '../src/do/posts/durable-post';

async function create_post(user: string, content: string) {
  const { post, workflowInstanceId } = await DurablePost.createPost(env, user, content);

  const results = await waitForWorkflow(env.CREATE_POST_WORKFLOW, workflowInstanceId);
  expect(results.status).toEqual('complete');
  return post;
}

describe('DurablePost', () => {
  it('should create a post and store it in the user posts', async () => {
    await createTestUser('post-author-001', 'Alice');
    const post = await create_post('post-author-001', 'hello, world');
    const storedPost = await env.DURABLE_POST.getByName(post.postId).getPost();
    expect(storedPost).toEqual(post);
  });

  it("should show a post in both the author's posts and a follower's feed when user follows and followee creates a post", async () => {
    // Create two test users: User A (follower) and User D==8 (followee)
    const userAStub = await createTestUser('user-a-follower', 'Alice');
    const userDStub = await createTestUser('user-d-followee', 'D==8');
    const { workflowInstanceId } = await userAStub.followUserByID('user-d-followee');

    const followRes = await waitForWorkflow(env.FOLLOW_USER_WORKFLOW, workflowInstanceId);
    expect(followRes.status).toBe('complete');

    const content = '2hello, world';
    const post = await create_post('user-d-followee', content);

    // Step 3: Verify the post appears in D==8's posts
    const dPosts = await userDStub.listPosts();
    expect(dPosts).toHaveLength(1);
    expect(dPosts[0].postId).toBe(post.postId);

    // Step 4: Verify the post appears in D==8's feed (author sees their own post)
    const dFeed = await userDStub.listFeed();
    expect(dFeed).toHaveLength(0);

    // Step 5: Verify the post appears in User A's feed (follower sees followee's post)
    const aFeed = await userAStub.listFeed();
    expect(aFeed).toHaveLength(1);
    expect(aFeed[0].postId).toBe(post.postId);

    // Step 6: Verify User A does NOT have the post in their authored posts
    const aPosts = await userAStub.listPosts();
    expect(aPosts).toHaveLength(0);

    // Step 7: Verify User A does NOT have the post in their authored posts
    await userAStub.removeFromFeed(post.postId);
    const aFeed2 = await userAStub.listFeed();
    expect(aFeed2).toHaveLength(0);
  });

  it('should append comments to a post', async () => {
    await createTestUser('comment-author-001', 'Comment Author');
    const post = await create_post('comment-author-001', 'post with comments');

    const postStub = env.DURABLE_POST.getByName(post.postId);
    const createdComment = await postStub.addComment('commenter-001', 'first!');
    expect(createdComment.commentId).toBeTruthy();
    expect(createdComment.content).toBe('first!');
    expect(createdComment.userId).toBe('commenter-001');
    expect(createdComment.likes).toBe(0);

    const storedPost = await postStub.getPost();
    expect(storedPost).toBeDefined();
    expect(storedPost?.comments).toHaveLength(1);
    expect(storedPost?.comments[0]).toEqual(createdComment);
  });
});
