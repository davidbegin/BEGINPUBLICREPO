import { drizzle } from 'drizzle-orm/d1';
import type { Context } from 'hono';
import { user, xHandleMap } from '../db/schema';
import { seedFollows, seedPosts, seedUsers } from '../dev/seed-fixtures';

const DEFAULT_TIMEOUT_MS = 30_000;
const POLL_INTERVAL_MS = 100;

type SeedSummary = {
  usersUpserted: number;
  usersInitializedInDo: number;
  followsCreated: number;
  followsSkipped: number;
  postsCreated: number;
  postsSkipped: number;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitFor(
  label: string,
  fn: () => Promise<boolean>,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<void> {
  const startedAt = Date.now();

  for (;;) {
    const done = await fn();
    if (done) {
      return;
    }

    if (Date.now() - startedAt > timeoutMs) {
      throw new Error(`Timed out waiting for ${label}`);
    }

    await sleep(POLL_INTERVAL_MS);
  }
}

async function ensureAuthorRefs(
  authorStub: ReturnType<Env['DURABLE_USER']['getByName']>,
  postId: string,
): Promise<void> {
  const [postRefs, feedRefs] = await Promise.all([authorStub.listPosts(), authorStub.listFeed()]);
  const hasPostRef = postRefs.some((item) => item.postId === postId);
  const hasFeedRef = feedRefs.some((item) => item.postId === postId);

  if (!hasPostRef) {
    await authorStub.createPost({ postId });
  }

  if (!hasFeedRef) {
    await authorStub.addToFeed({ postId });
  }
}

async function ensureFollowerFeedRef(
  followerStub: ReturnType<Env['DURABLE_USER']['getByName']>,
  postId: string,
): Promise<void> {
  const feedRefs = await followerStub.listFeed();
  const hasFeedRef = feedRefs.some((item) => item.postId === postId);
  if (!hasFeedRef) {
    await followerStub.addToFeed({ postId });
  }
}

export async function handleDevSeed(c: Context<{ Bindings: Env }>) {
  const summary: SeedSummary = {
    usersUpserted: 0,
    usersInitializedInDo: 0,
    followsCreated: 0,
    followsSkipped: 0,
    postsCreated: 0,
    postsSkipped: 0,
  };

  const db = drizzle(c.env.DB);

  for (const seededUser of seedUsers) {
    await db
      .insert(user)
      .values({
        id: seededUser.id,
        name: seededUser.name,
        email: seededUser.email,
        emailVerified: true,
        image: seededUser.image,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: user.id,
        set: {
          name: seededUser.name,
          email: seededUser.email,
          emailVerified: true,
          image: seededUser.image,
          updatedAt: new Date(),
        },
      });

    await db
      .insert(xHandleMap)
      .values({
        handle: seededUser.handle,
        userId: seededUser.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: xHandleMap.handle,
        set: {
          userId: seededUser.id,
          updatedAt: new Date(),
        },
      });

    summary.usersUpserted += 1;
  }

  for (const seededUser of seedUsers) {
    const stub = c.env.DURABLE_USER.getByName(seededUser.id);
    await stub.createUser({
      id: seededUser.id,
      name: seededUser.name,
      email: seededUser.email,
      emailVerified: true,
      image: seededUser.image,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    summary.usersInitializedInDo += 1;
  }

  for (const follow of seedFollows) {
    const followerStub = c.env.DURABLE_USER.getByName(follow.followerId);
    const following = await followerStub.getFollowing();
    const alreadyFollowing = following.some((item) => item.followingId === follow.followeeId);

    if (alreadyFollowing) {
      summary.followsSkipped += 1;
    } else {
      await followerStub.followUserByID(follow.followeeId);
      summary.followsCreated += 1;
    }

    await waitFor(`follow edge ${follow.followerId}->${follow.followeeId}`, async () => {
      const [followerState, followeeState] = await Promise.all([
        c.env.DURABLE_USER.getByName(follow.followerId).getFollowing(),
        c.env.DURABLE_USER.getByName(follow.followeeId).getFollowers(),
      ]);

      const edgeOnFollower = followerState.some((item) => item.followingId === follow.followeeId);
      const edgeOnFollowee = followeeState.some((item) => item.followerId === follow.followerId);
      return edgeOnFollower && edgeOnFollowee;
    });
  }

  for (const seededPost of seedPosts) {
    const postStub = c.env.DURABLE_POST.getByName(seededPost.postId);
    const existingPost = await postStub.getPost();

    if (existingPost) {
      summary.postsSkipped += 1;
    } else {
      await postStub.createPost(seededPost.postId, seededPost.userId, seededPost.content);
      summary.postsCreated += 1;
    }

    const authorStub = c.env.DURABLE_USER.getByName(seededPost.userId);
    await ensureAuthorRefs(authorStub, seededPost.postId);

    await waitFor(`author post ref ${seededPost.postId}`, async () => {
      const postRefs = await authorStub.listPosts();
      return postRefs.some((item) => item.postId === seededPost.postId);
    });

    await waitFor(`author feed ref ${seededPost.postId}`, async () => {
      const feedRefs = await authorStub.listFeed();
      return feedRefs.some((item) => item.postId === seededPost.postId);
    });

    const followers = await authorStub.getFollowers();
    for (const follower of followers) {
      const followerStub = c.env.DURABLE_USER.getByName(follower.followerId);
      await ensureFollowerFeedRef(followerStub, seededPost.postId);

      await waitFor(`follower feed ref ${follower.followerId}<-${seededPost.postId}`, async () => {
        const feedRefs = await followerStub.listFeed();
        return feedRefs.some((item) => item.postId === seededPost.postId);
      });
    }
  }

  return c.json({ ok: true, summary });
}
