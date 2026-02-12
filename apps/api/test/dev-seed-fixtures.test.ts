import { describe, expect, it } from 'vitest';
import { resolveDevSeedConfig } from '../src/dev/seed-contract';
import { generateSeedGraphFixtures } from '../src/dev/seed-fixtures';

describe('dev seed fixtures', () => {
  it('creates deterministic fixture counts from config', () => {
    const config = resolveDevSeedConfig({
      userCount: 25,
      minFollowing: 3,
      maxFollowing: 3,
      postsPerUser: 2,
      randomSeed: 99,
    });

    const fixtures = generateSeedGraphFixtures(config);
    expect(fixtures.users).toHaveLength(25);
    expect(fixtures.follows).toHaveLength(75);
    expect(fixtures.posts).toHaveLength(50);
  });

  it('never creates self-follow edges', () => {
    const config = resolveDevSeedConfig({
      userCount: 50,
      minFollowing: 0,
      maxFollowing: 10,
      postsPerUser: 0,
      randomSeed: 123,
    });

    const fixtures = generateSeedGraphFixtures(config);
    const hasSelfEdge = fixtures.follows.some((edge) => edge.followerId === edge.followeeId);
    expect(hasSelfEdge).toBe(false);
  });

  it('clamps min/max following to safe range', () => {
    const config = resolveDevSeedConfig({
      userCount: 4,
      minFollowing: 100,
      maxFollowing: 200,
    });

    expect(config.minFollowing).toBe(3);
    expect(config.maxFollowing).toBe(3);
  });
});
