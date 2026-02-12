import { count, eq, like, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { user, xHandleMap } from '../db/schema';
import type { Post } from '../do/posts/durable-post';
import type { SeedFollowFixture, SeedPostFixture, SeedUserFixture } from './seed-fixtures';

const SEED_EMAIL_FILTER = '%@seed.local';
const BATCH_SIZE = 20;

type UserDbRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  handle: string | null;
  createdAt: Date;
};

type FollowEdgeApplySummary = {
  created: number;
  healed: number;
  skipped: number;
};

export type UserAccountWithStats = {
  userId: string;
  handle: string | null;
  name: string | null;
  email: string;
  image: string | null;
  followerCount: number;
  followingCount: number;
  createdAt: number;
};

export type UserAccountWithStatsResult = {
  total: number;
  accounts: UserAccountWithStats[];
};

export type FollowEdgeResult = {
  followingInserted: boolean;
  followerInserted: boolean;
};

async function runInBatches<T>(
  items: T[],
  handler: (item: T) => Promise<void>,
  batchSize = BATCH_SIZE,
): Promise<void> {
  for (let index = 0; index < items.length; index += batchSize) {
    const batch = items.slice(index, index + batchSize);
    await Promise.all(batch.map((item) => handler(item)));
  }
}

export async function upsertSeedUsers(env: Env, usersToUpsert: SeedUserFixture[]): Promise<number> {
  const db = drizzle(env.DB);

  for (const nextUser of usersToUpsert) {
    await db
      .insert(user)
      .values({
        id: nextUser.id,
        name: nextUser.name,
        email: nextUser.email,
        emailVerified: true,
        image: nextUser.image,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: user.id,
        set: {
          name: nextUser.name,
          email: nextUser.email,
          emailVerified: true,
          image: nextUser.image,
          updatedAt: new Date(),
        },
      });

    await db
      .insert(xHandleMap)
      .values({
        handle: nextUser.handle,
        userId: nextUser.id,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: xHandleMap.handle,
        set: {
          userId: nextUser.id,
          updatedAt: new Date(),
        },
      });
  }

  return usersToUpsert.length;
}

export async function initializeSeedUsersInDo(env: Env, usersToInitialize: SeedUserFixture[]): Promise<number> {
  await runInBatches(usersToInitialize, async (nextUser) => {
    const stub = env.DURABLE_USER.getByName(nextUser.id);
    await stub.createUser({
      id: nextUser.id,
      name: nextUser.name,
      email: nextUser.email,
      emailVerified: true,
      image: nextUser.image,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  });

  return usersToInitialize.length;
}

export async function ensureFollowEdge(
  env: Env,
  followerId: string,
  followeeId: string,
): Promise<FollowEdgeResult> {
  if (followerId === followeeId) {
    return {
      followingInserted: false,
      followerInserted: false,
    };
  }

  const followerStub = env.DURABLE_USER.getByName(followerId);
  const followeeStub = env.DURABLE_USER.getByName(followeeId);

  // Direction 1: follower -> followee
  const [followingInserted, followerInserted] = await Promise.all([
    followerStub.insertFollowingUserId(followeeId),
    followeeStub.insertFollowerUserId(followerId),
  ]);

  return {
    followingInserted,
    followerInserted,
  };
}

/**
 * Ensures a bidirectional (mutual) follow relationship exists between two users.
 * This creates BOTH edges: userA follows userB AND userB follows userA.
 */
export async function ensureBidirectionalFollowEdge(
  env: Env,
  userA: string,
  userB: string,
): Promise<{ forward: FollowEdgeResult; reverse: FollowEdgeResult }> {
  const [forward, reverse] = await Promise.all([
    ensureFollowEdge(env, userA, userB),
    ensureFollowEdge(env, userB, userA),
  ]);

  return { forward, reverse };
}

export async function applyFollowGraph(
  env: Env,
  follows: SeedFollowFixture[],
): Promise<FollowEdgeApplySummary> {
  const summary: FollowEdgeApplySummary = {
    created: 0,
    healed: 0,
    skipped: 0,
  };

  const seen = new Set<string>();
  const deduplicated = follows.filter((follow) => {
    const key = `${follow.followerId}:${follow.followeeId}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });

  await runInBatches(deduplicated, async (follow) => {
    const result = await ensureFollowEdge(env, follow.followerId, follow.followeeId);
    if (result.followingInserted && result.followerInserted) {
      summary.created += 1;
      return;
    }

    if (result.followingInserted || result.followerInserted) {
      summary.healed += 1;
      return;
    }

    summary.skipped += 1;
  });

  return summary;
}

export async function applySeedPosts(
  env: Env,
  posts: SeedPostFixture[],
): Promise<{ created: number; skipped: number }> {
  let created = 0;
  let skipped = 0;

  for (const seededPost of posts) {
    const postStub = env.DURABLE_POST.getByName(seededPost.postId);
    const existingPost = await postStub.getPost();

    if (!existingPost) {
      const nextPost: Post = {
        postId: seededPost.postId,
        userId: seededPost.userId,
        content: seededPost.content,
        comments: [],
        likes: 0,
        timestamp: Date.now(),
      };
      await postStub.restorePost(nextPost);
      created += 1;
    } else {
      skipped += 1;
    }

    const authorStub = env.DURABLE_USER.getByName(seededPost.userId);
    await Promise.all([
      authorStub.createPost({ postId: seededPost.postId }),
      authorStub.addToFeed({ postId: seededPost.postId }),
    ]);

    const followers = await authorStub.getFollowers();
    await runInBatches(followers, async (follower) => {
      const followerStub = env.DURABLE_USER.getByName(follower.followerId);
      await followerStub.addToFeed({ postId: seededPost.postId });
    });
  }

  return { created, skipped };
}

export async function listUsersWithStats(
  env: Env,
  limit: number,
  offset: number,
): Promise<UserAccountWithStatsResult> {
  const db = drizzle(env.DB);
  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        handle: xHandleMap.handle,
        createdAt: user.createdAt,
      })
      .from(user)
      .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
      .orderBy(sql`${user.createdAt} desc`)
      .limit(limit)
      .offset(offset),
    db.select({ total: count() }).from(user),
  ]);

  const typedRows: UserDbRow[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    image: row.image,
    handle: row.handle,
    createdAt: row.createdAt,
  }));

  const accounts: UserAccountWithStats[] = await Promise.all(
    typedRows.map(async (row) => {
      const stub = env.DURABLE_USER.getByName(row.id);
      const stats = await stub.getFollowerStats();

      return {
        userId: row.id,
        handle: row.handle,
        name: row.name,
        email: row.email,
        image: row.image,
        followerCount: stats.followerCount,
        followingCount: stats.followingCount,
        createdAt: row.createdAt.getTime(),
      };
    }),
  );

  return {
    total: Number(totalRows[0]?.total ?? 0),
    accounts,
  };
}

export async function listAllSeedUserIds(env: Env): Promise<string[]> {
  const db = drizzle(env.DB);
  const rows = await db
    .select({ id: user.id })
    .from(user)
    .where(like(user.email, SEED_EMAIL_FILTER))
    .orderBy(sql`${user.createdAt} asc`);

  return rows.map((row) => row.id);
}

export async function getUserWithHandleById(
  env: Env,
  userId: string,
): Promise<{
  userId: string;
  name: string;
  email: string;
  image: string | null;
  handle: string | null;
} | null> {
  const db = drizzle(env.DB);
  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      handle: xHandleMap.handle,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(user.id, xHandleMap.userId))
    .where(eq(user.id, userId))
    .limit(1);

  return rows[0] ?? null;
}
