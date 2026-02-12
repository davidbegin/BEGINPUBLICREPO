import type { ResolvedDevSeedConfig } from './seed-contract';

const ID_WIDTH = 6;

const seedPostTemplates = [
  'Shipping another local test run.',
  'Checking follower graph edge cases.',
  'Profiling feed fan-out in dev mode.',
  'Verifying top friends ranking logic.',
  'Debugging post and comment consistency.',
] as const;

export type SeedUserFixture = {
  id: string;
  handle: string;
  name: string;
  email: string;
  image: string | null;
};

export type SeedFollowFixture = {
  followerId: string;
  followeeId: string;
};

export type SeedPostFixture = {
  postId: string;
  userId: string;
  content: string;
};

export type SeedGraphFixtures = {
  users: SeedUserFixture[];
  follows: SeedFollowFixture[];
  posts: SeedPostFixture[];
};

export function createSeedUserFixture(index: number): SeedUserFixture {
  const padded = String(index).padStart(ID_WIDTH, '0');
  const handle = `seed_user_${padded}`;

  return {
    id: `seed_user_${padded}`,
    handle,
    name: `Seed User ${padded}`,
    email: `${handle}@seed.local`,
    image: null,
  };
}

export function createAdditionalSeedUsers(
  existingUserIds: Set<string>,
  requestedCount: number,
): SeedUserFixture[] {
  const created: SeedUserFixture[] = [];
  let nextIndex = 1;

  while (created.length < requestedCount) {
    const candidate = createSeedUserFixture(nextIndex);
    nextIndex += 1;

    if (existingUserIds.has(candidate.id)) {
      continue;
    }

    existingUserIds.add(candidate.id);
    created.push(candidate);
  }

  return created;
}

export function createSeededRng(seed: number): () => number {
  let state = seed + 0x6d2b79f5;

  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickUnique<T>(items: T[], requestedCount: number, rng: () => number): T[] {
  if (requestedCount <= 0 || items.length === 0) {
    return [];
  }

  const pool = [...items];
  const count = Math.min(requestedCount, pool.length);
  const selected: T[] = [];

  for (let index = 0; index < count; index += 1) {
    const randomIndex = Math.floor(rng() * pool.length);
    selected.push(pool[randomIndex]);
    pool.splice(randomIndex, 1);
  }

  return selected;
}

function randomInteger(min: number, max: number, rng: () => number): number {
  if (max <= min) {
    return min;
  }

  return Math.floor(rng() * (max - min + 1)) + min;
}

function createSeedUsers(userCount: number): SeedUserFixture[] {
  const users: SeedUserFixture[] = [];
  for (let index = 1; index <= userCount; index += 1) {
    users.push(createSeedUserFixture(index));
  }

  return users;
}

function createSeedFollows(
  users: SeedUserFixture[],
  config: ResolvedDevSeedConfig,
  rng: () => number,
): SeedFollowFixture[] {
  const follows: SeedFollowFixture[] = [];

  for (const user of users) {
    const followeePool = users
      .filter((candidate) => candidate.id !== user.id)
      .map((candidate) => candidate.id);
    const followCount = randomInteger(config.minFollowing, config.maxFollowing, rng);
    const selectedFollowees = pickUnique(followeePool, followCount, rng);

    for (const followeeId of selectedFollowees) {
      follows.push({
        followerId: user.id,
        followeeId,
      });
    }
  }

  return follows;
}

function createSeedPosts(users: SeedUserFixture[], postsPerUser: number): SeedPostFixture[] {
  if (postsPerUser <= 0) {
    return [];
  }

  const posts: SeedPostFixture[] = [];

  for (let userIndex = 0; userIndex < users.length; userIndex += 1) {
    const user = users[userIndex];

    for (let postIndex = 0; postIndex < postsPerUser; postIndex += 1) {
      const postNumber = String(postIndex + 1).padStart(2, '0');
      const userNumber = String(userIndex + 1).padStart(4, '0');
      const template = seedPostTemplates[(userIndex + postIndex) % seedPostTemplates.length];

      posts.push({
        postId: `seed_post_${userNumber}_${postNumber}`,
        userId: user.id,
        content: `${template} (@${user.handle})`,
      });
    }
  }

  return posts;
}

export function generateSeedGraphFixtures(config: ResolvedDevSeedConfig): SeedGraphFixtures {
  const users = createSeedUsers(config.userCount);
  const rng = createSeededRng(config.randomSeed);
  const follows = createSeedFollows(users, config, rng);
  const posts = createSeedPosts(users, config.postsPerUser);

  return {
    users,
    follows,
    posts,
  };
}
