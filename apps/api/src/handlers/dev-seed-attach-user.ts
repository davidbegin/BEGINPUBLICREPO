import type { Context } from 'hono';
import {
  devSeedAttachUserRequestSchema,
  devSeedAttachUserResponseSchema,
  resolveDevSeedAttachUserConfig,
  type DevSeedAttachUserResponse,
} from '../dev/seed-contract';
import { createAdditionalSeedUsers, createSeededRng, pickUnique } from '../dev/seed-fixtures';
import {
  ensureBidirectionalFollowEdge,
  ensureFollowEdge,
  getUserWithHandleById,
  initializeSeedUsersInDo,
  listAllSeedUserIds,
  upsertSeedUsers,
} from '../dev/seed-runtime';

type FollowApplicationSummary = {
  created: number;
  healed: number;
  skipped: number;
};

async function applyFollowEdges(
  env: Env,
  edges: Array<{ followerId: string; followeeId: string }>,
): Promise<FollowApplicationSummary> {
  const summary: FollowApplicationSummary = {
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

/**
 * Applies bidirectional (mutual) follow edges between user pairs.
 * Each edge creates BOTH directions: userA -> userB AND userB -> userA.
 */
async function applyBidirectionalFollowEdges(
  env: Env,
  pairs: Array<[string, string]>,
): Promise<FollowApplicationSummary> {
  const summary: FollowApplicationSummary = {
    created: 0,
    healed: 0,
    skipped: 0,
  };

  for (const [userA, userB] of pairs) {
    const result = await ensureBidirectionalFollowEdge(env, userA, userB);

    // A bidirectional edge is "created" only if BOTH directions are new
    if (result.forward.followingInserted && result.forward.followerInserted &&
        result.reverse.followingInserted && result.reverse.followerInserted) {
      summary.created += 1;
      continue;
    }

    // "healed" if at least one direction is new (partially existed before)
    if (result.forward.followingInserted || result.forward.followerInserted ||
        result.reverse.followingInserted || result.reverse.followerInserted) {
      summary.healed += 1;
      continue;
    }

    summary.skipped += 1;
  }

  return summary;
}

export async function handleDevSeedAttachUser(c: Context<{ Bindings: Env }>) {
  const rawBody = await c.req.json().catch(() => ({}));
  const parsedBody = devSeedAttachUserRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const config = resolveDevSeedAttachUserConfig(parsedBody.data);
  const targetUser = await getUserWithHandleById(c.env, config.userId);
  if (!targetUser) {
    return c.json(
      {
        error:
          'Target user was not found. Sign in once locally first, then rerun with your user id.',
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

  const existingFollowers = await targetStub.getFollowers();
  const existingFollowerIds = new Set(existingFollowers.map((entry) => entry.followerId));

  const allSeedUserIds = await listAllSeedUserIds(c.env);
  const candidateSeedUserIds = allSeedUserIds.filter(
    (seedUserId) => seedUserId !== targetUser.userId && !existingFollowerIds.has(seedUserId),
  );

  const missingFollowers = Math.max(config.followerCount - candidateSeedUserIds.length, 0);

  if (missingFollowers > 0) {
    const occupiedIds = new Set(allSeedUserIds);
    occupiedIds.add(targetUser.userId);

    const additionalSeedUsers = createAdditionalSeedUsers(occupiedIds, missingFollowers);
    await upsertSeedUsers(c.env, additionalSeedUsers);
    await initializeSeedUsersInDo(c.env, additionalSeedUsers);

    for (const additionalUser of additionalSeedUsers) {
      candidateSeedUserIds.push(additionalUser.id);
    }
  }

  const rng = createSeededRng(config.randomSeed);
  const selectedFollowerIds = pickUnique(candidateSeedUserIds, config.followerCount, rng);
  const selectedMutualIds = pickUnique(selectedFollowerIds, config.mutualCount, rng);

  // Create follower edges: selected followers -> target (one-way)
  const followerSummary = await applyFollowEdges(
    c.env,
    selectedFollowerIds.map((followerId) => ({
      followerId,
      followeeId: targetUser.userId,
    })),
  );

  // Create mutual edges: bidirectional relationships between target and selected mutuals
  // This ensures BOTH: target follows mutual AND mutual follows target
  const mutualPairs: Array<[string, string]> = selectedMutualIds.map((seedUserId) => [
    targetUser.userId,
    seedUserId,
  ]);
  const mutualSummary = await applyBidirectionalFollowEdges(c.env, mutualPairs);

  const stats = await targetStub.getFollowerStats();

  const payload = {
    ok: true,
    config,
    target: {
      userId: targetUser.userId,
      handle: targetUser.handle,
      name: targetUser.name,
      email: targetUser.email,
    },
    summary: {
      followersRequested: config.followerCount,
      followersCreated: followerSummary.created,
      followersHealed: followerSummary.healed,
      followersSkipped: followerSummary.skipped,
      mutualsRequested: config.mutualCount,
      mutualsCreated: mutualSummary.created,
      mutualsHealed: mutualSummary.healed,
      mutualsSkipped: mutualSummary.skipped,
      followerCount: stats.followerCount,
      followingCount: stats.followingCount,
    },
    selectedFollowerIds,
    selectedMutualIds,
  } satisfies DevSeedAttachUserResponse;

  const parsedPayload = devSeedAttachUserResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid attach-user response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
