import type { Context } from 'hono';
import {
  devSeedAddRequestSchema,
  devSeedAddResponseSchema,
  type DevSeedAddResponse,
} from '../dev/seed-contract';
import {
  createAdditionalSeedUsers,
  createSeededRng,
  pickUnique,
} from '../dev/seed-fixtures';
import {
  ensureFollowEdge,
  getUserWithHandleById,
  initializeSeedUsersInDo,
  listAllSeedUserIds,
  upsertSeedUsers,
} from '../dev/seed-runtime';

type Edge = {
  followerId: string;
  followeeId: string;
};

type EdgeSummary = {
  created: number;
  healed: number;
  skipped: number;
};

const DEFAULT_RANDOM_SEED = 20260212;

function buildRandomFollowEdges(userIds: string[], requestedCount: number, rng: () => number): Edge[] {
  if (requestedCount <= 0 || userIds.length < 2) {
    return [];
  }

  const maxPossible = userIds.length * (userIds.length - 1);
  const targetCount = Math.min(requestedCount, maxPossible);
  const seen = new Set<string>();
  const edges: Edge[] = [];
  const maxAttempts = targetCount * 40;
  let attempts = 0;

  while (edges.length < targetCount && attempts < maxAttempts) {
    attempts += 1;

    const followerId = userIds[Math.floor(rng() * userIds.length)];
    const followeeId = userIds[Math.floor(rng() * userIds.length)];
    if (followerId === followeeId) {
      continue;
    }

    const key = `${followerId}:${followeeId}`;
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    edges.push({ followerId, followeeId });
  }

  return edges;
}

async function applyEdges(env: Env, edges: Edge[]): Promise<EdgeSummary> {
  const summary: EdgeSummary = {
    created: 0,
    healed: 0,
    skipped: 0,
  };

  for (const edge of edges) {
    const result = await ensureFollowEdge(env, edge.followerId, edge.followeeId);
    if (result.followingInserted && result.followerInserted) {
      summary.created += 1;
      continue;
    }

    if (result.followingInserted || result.followerInserted) {
      summary.healed += 1;
      continue;
    }

    summary.skipped += 1;
  }

  return summary;
}

export async function handleDevSeedAdd(c: Context<{ Bindings: Env }>) {
  const rawBody = await c.req.json().catch(() => ({}));
  const parsedBody = devSeedAddRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const config = {
    ...parsedBody.data,
    randomSeed: parsedBody.data.randomSeed ?? DEFAULT_RANDOM_SEED,
  };

  const targetUser = await getUserWithHandleById(c.env, config.userId);
  if (!targetUser) {
    return c.json(
      {
        error:
          'Target user was not found. Sign in once locally first, then rerun this command with your user id.',
      },
      404,
    );
  }

  const targetStub = c.env.DURABLE_USER.getByName(targetUser.userId);
  await targetStub.createUser({
    id: targetUser.userId,
    name: targetUser.name,
    email: targetUser.email,
    emailVerified: true,
    image: targetUser.image,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const existingSeedUserIds = await listAllSeedUserIds(c.env);
  const occupiedIds = new Set(existingSeedUserIds);
  occupiedIds.add(targetUser.userId);

  const addedSeedUsers = createAdditionalSeedUsers(occupiedIds, config.userCount);
  const usersCreated = await upsertSeedUsers(c.env, addedSeedUsers);
  const usersInitializedInDo = await initializeSeedUsersInDo(c.env, addedSeedUsers);

  const allSeedUserIds = [...existingSeedUserIds, ...addedSeedUsers.map((user) => user.id)];
  const rng = createSeededRng(config.randomSeed);

  const randomGraphConnectionCount = config.userCount * 3;
  const randomEdges = buildRandomFollowEdges(allSeedUserIds, randomGraphConnectionCount, rng);
  const randomSummary = await applyEdges(c.env, randomEdges);

  let candidateFollowerIds = allSeedUserIds.filter((seedUserId) => seedUserId !== targetUser.userId);
  const missingFollowers = Math.max(config.connectionCount - candidateFollowerIds.length, 0);
  if (missingFollowers > 0) {
    const expandedOccupiedIds = new Set(candidateFollowerIds);
    expandedOccupiedIds.add(targetUser.userId);

    const extraSeedUsers = createAdditionalSeedUsers(expandedOccupiedIds, missingFollowers);
    await upsertSeedUsers(c.env, extraSeedUsers);
    await initializeSeedUsersInDo(c.env, extraSeedUsers);

    candidateFollowerIds = [...candidateFollowerIds, ...extraSeedUsers.map((user) => user.id)];
  }

  const selectedConnectionFollowerIds = pickUnique(candidateFollowerIds, config.connectionCount, rng);
  const targetEdges: Edge[] = selectedConnectionFollowerIds.map((followerId) => ({
    followerId,
    followeeId: targetUser.userId,
  }));
  const targetSummary = await applyEdges(c.env, targetEdges);

  const targetStats = await targetStub.getFollowerStats();
  const payload = {
    ok: true,
    config: {
      userId: targetUser.userId,
      userCount: config.userCount,
      connectionCount: config.connectionCount,
      randomSeed: config.randomSeed,
      randomGraphConnectionCount,
    },
    target: {
      userId: targetUser.userId,
      handle: targetUser.handle,
      name: targetUser.name,
      email: targetUser.email,
    },
    summary: {
      usersCreated,
      usersInitializedInDo,
      randomConnectionsRequested: randomEdges.length,
      randomConnectionsCreated: randomSummary.created,
      randomConnectionsHealed: randomSummary.healed,
      randomConnectionsSkipped: randomSummary.skipped,
      targetConnectionsRequested: targetEdges.length,
      targetConnectionsCreated: targetSummary.created,
      targetConnectionsHealed: targetSummary.healed,
      targetConnectionsSkipped: targetSummary.skipped,
      targetFollowerCount: targetStats.followerCount,
      targetFollowingCount: targetStats.followingCount,
    },
  } satisfies DevSeedAddResponse;

  const parsedPayload = devSeedAddResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid add response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
