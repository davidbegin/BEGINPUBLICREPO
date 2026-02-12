import { z } from 'zod';

export const MAX_SEED_USERS = 2_000;
export const MAX_FOLLOWING_PER_USER = 500;
export const MAX_POSTS_PER_USER = 10;
export const MAX_ATTACH_FOLLOWERS = 2_000;
const MAX_RANDOM_SEED = 2_147_483_647;

export const devSeedRequestSchema = z.object({
  userCount: z.number().int().min(4).max(MAX_SEED_USERS).optional(),
  minFollowing: z.number().int().min(0).max(MAX_FOLLOWING_PER_USER).optional(),
  maxFollowing: z.number().int().min(0).max(MAX_FOLLOWING_PER_USER).optional(),
  postsPerUser: z.number().int().min(0).max(MAX_POSTS_PER_USER).optional(),
  randomSeed: z.number().int().min(0).max(MAX_RANDOM_SEED).optional(),
});

export type DevSeedRequest = z.infer<typeof devSeedRequestSchema>;

export type ResolvedDevSeedConfig = {
  userCount: number;
  minFollowing: number;
  maxFollowing: number;
  postsPerUser: number;
  randomSeed: number;
};

export const DEV_SEED_DEFAULTS: ResolvedDevSeedConfig = {
  userCount: 120,
  minFollowing: 6,
  maxFollowing: 16,
  postsPerUser: 0,
  randomSeed: 1337,
};

export function resolveDevSeedConfig(input: DevSeedRequest): ResolvedDevSeedConfig {
  const userCount = input.userCount ?? DEV_SEED_DEFAULTS.userCount;
  const maxPossibleFollowing = Math.max(userCount - 1, 0);

  const requestedMin = input.minFollowing ?? DEV_SEED_DEFAULTS.minFollowing;
  const requestedMax = input.maxFollowing ?? DEV_SEED_DEFAULTS.maxFollowing;

  const boundedMax = Math.min(requestedMax, maxPossibleFollowing);
  const boundedMin = Math.min(requestedMin, maxPossibleFollowing, boundedMax);

  return {
    userCount,
    minFollowing: boundedMin,
    maxFollowing: boundedMax,
    postsPerUser: input.postsPerUser ?? DEV_SEED_DEFAULTS.postsPerUser,
    randomSeed: input.randomSeed ?? DEV_SEED_DEFAULTS.randomSeed,
  };
}

export const devSeedListAccountsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(250).optional().default(50),
  offset: z.coerce.number().int().min(0).optional().default(0),
});

export type DevSeedListAccountsQuery = z.infer<typeof devSeedListAccountsQuerySchema>;

export const devSeedAttachUserRequestSchema = z.object({
  userId: z.string().trim().min(1),
  followerCount: z.number().int().min(1).max(MAX_ATTACH_FOLLOWERS).optional(),
  mutualCount: z.number().int().min(0).max(MAX_ATTACH_FOLLOWERS).optional(),
  randomSeed: z.number().int().min(0).max(MAX_RANDOM_SEED).optional(),
});

export type DevSeedAttachUserRequest = z.infer<typeof devSeedAttachUserRequestSchema>;

export type ResolvedDevSeedAttachUserConfig = {
  userId: string;
  followerCount: number;
  mutualCount: number;
  randomSeed: number;
};

export const DEV_SEED_ATTACH_DEFAULTS: Omit<ResolvedDevSeedAttachUserConfig, 'userId'> = {
  followerCount: 50,
  mutualCount: 4,
  randomSeed: 7331,
};

export function resolveDevSeedAttachUserConfig(
  input: DevSeedAttachUserRequest,
): ResolvedDevSeedAttachUserConfig {
  const followerCount = input.followerCount ?? DEV_SEED_ATTACH_DEFAULTS.followerCount;
  const requestedMutualCount = input.mutualCount ?? DEV_SEED_ATTACH_DEFAULTS.mutualCount;

  return {
    userId: input.userId,
    followerCount,
    mutualCount: Math.min(requestedMutualCount, followerCount),
    randomSeed: input.randomSeed ?? DEV_SEED_ATTACH_DEFAULTS.randomSeed,
  };
}

export const devSeedAccountSummarySchema = z.object({
  userId: z.string().min(1),
  handle: z.string().nullable(),
  name: z.string().nullable(),
  email: z.string().email(),
  image: z.string().nullable(),
  followerCount: z.number().int().min(0),
  followingCount: z.number().int().min(0),
  createdAt: z.number().int().min(0),
});

export type DevSeedAccountSummary = z.infer<typeof devSeedAccountSummarySchema>;

export const devSeedListAccountsResponseSchema = z.object({
  ok: z.literal(true),
  paging: z.object({
    limit: z.number().int().min(1),
    offset: z.number().int().min(0),
    total: z.number().int().min(0),
  }),
  accounts: z.array(devSeedAccountSummarySchema),
});

export type DevSeedListAccountsResponse = z.infer<typeof devSeedListAccountsResponseSchema>;

export const devSeedResponseSchema = z.object({
  ok: z.literal(true),
  config: z.object({
    userCount: z.number().int().min(4),
    minFollowing: z.number().int().min(0),
    maxFollowing: z.number().int().min(0),
    postsPerUser: z.number().int().min(0),
    randomSeed: z.number().int().min(0),
  }),
  summary: z.object({
    usersRequested: z.number().int().min(0),
    usersUpserted: z.number().int().min(0),
    usersInitializedInDo: z.number().int().min(0),
    followsRequested: z.number().int().min(0),
    followsCreated: z.number().int().min(0),
    followsHealed: z.number().int().min(0),
    followsSkipped: z.number().int().min(0),
    postsRequested: z.number().int().min(0),
    postsCreated: z.number().int().min(0),
    postsSkipped: z.number().int().min(0),
  }),
});

export type DevSeedResponse = z.infer<typeof devSeedResponseSchema>;

export const devSeedAttachUserResponseSchema = z.object({
  ok: z.literal(true),
  config: z.object({
    userId: z.string().min(1),
    followerCount: z.number().int().min(1),
    mutualCount: z.number().int().min(0),
    randomSeed: z.number().int().min(0),
  }),
  target: z.object({
    userId: z.string().min(1),
    handle: z.string().nullable(),
    name: z.string().nullable(),
    email: z.string().email(),
  }),
  summary: z.object({
    followersRequested: z.number().int().min(0),
    followersCreated: z.number().int().min(0),
    followersHealed: z.number().int().min(0),
    followersSkipped: z.number().int().min(0),
    mutualsRequested: z.number().int().min(0),
    mutualsCreated: z.number().int().min(0),
    mutualsHealed: z.number().int().min(0),
    mutualsSkipped: z.number().int().min(0),
    followerCount: z.number().int().min(0),
    followingCount: z.number().int().min(0),
  }),
  selectedFollowerIds: z.array(z.string().min(1)),
  selectedMutualIds: z.array(z.string().min(1)),
});

export type DevSeedAttachUserResponse = z.infer<typeof devSeedAttachUserResponseSchema>;

export const devSeedAddRequestSchema = z.object({
  userId: z.string().trim().min(1),
  userCount: z.number().int().min(1).max(MAX_SEED_USERS),
  connectionCount: z.number().int().min(0).max(MAX_ATTACH_FOLLOWERS),
  randomSeed: z.number().int().min(0).max(MAX_RANDOM_SEED).optional(),
});

export type DevSeedAddRequest = z.infer<typeof devSeedAddRequestSchema>;

export const devSeedAddResponseSchema = z.object({
  ok: z.literal(true),
  config: z.object({
    userId: z.string().min(1),
    userCount: z.number().int().min(1),
    connectionCount: z.number().int().min(0),
    randomSeed: z.number().int().min(0),
    randomGraphConnectionCount: z.number().int().min(0),
  }),
  target: z.object({
    userId: z.string().min(1),
    handle: z.string().nullable(),
    name: z.string().nullable(),
    email: z.string().email(),
  }),
  summary: z.object({
    usersCreated: z.number().int().min(0),
    usersInitializedInDo: z.number().int().min(0),
    randomConnectionsRequested: z.number().int().min(0),
    randomConnectionsCreated: z.number().int().min(0),
    randomConnectionsHealed: z.number().int().min(0),
    randomConnectionsSkipped: z.number().int().min(0),
    targetConnectionsRequested: z.number().int().min(0),
    targetConnectionsCreated: z.number().int().min(0),
    targetConnectionsHealed: z.number().int().min(0),
    targetConnectionsSkipped: z.number().int().min(0),
    targetFollowerCount: z.number().int().min(0),
    targetFollowingCount: z.number().int().min(0),
  }),
});

export type DevSeedAddResponse = z.infer<typeof devSeedAddResponseSchema>;

export const devSeedResetResponseSchema = z.object({
  ok: z.literal(true),
  summary: z.object({
    tablesCleared: z.array(
      z.object({
        table: z.string().min(1),
        deletedRows: z.number().int().min(0),
      }),
    ),
  }),
});

export type DevSeedResetResponse = z.infer<typeof devSeedResetResponseSchema>;
