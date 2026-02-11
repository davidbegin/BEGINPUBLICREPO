import { describe, expect, it } from 'vitest';
import { evaluateGroupFormula } from '../src/groups/formula-engine';

describe('group formula engine', () => {
  it('evaluates numeric comparisons with field references', () => {
    const match = evaluateGroupFormula('followerCount >= 3', {
      followerCount: 5,
      followingCount: 2,
      postCount: 10,
      accountAgeDays: 15,
      emailVerified: true,
      name: 'Alice',
      handle: 'alice',
    });
    expect(match).toBe(true);
  });

  it('supports functions and string operators', () => {
    const match = evaluateGroupFormula(
      'len(lower(name)) >= 5 && lower(handle) startsWith "ro"',
      {
      followerCount: 1,
      followingCount: 1,
      postCount: 1,
      accountAgeDays: 1,
      emailVerified: true,
      name: 'Robert',
      handle: 'rob',
      },
    );
    expect(match).toBe(true);
  });

  it('supports nested boolean logic', () => {
    const match = evaluateGroupFormula('(postCount >= 2) && !(emailVerified == false)', {
      followerCount: 0,
      followingCount: 0,
      postCount: 3,
      accountAgeDays: 1,
      emailVerified: true,
      name: 'A',
      handle: 'a',
    });
    expect(match).toBe(true);
  });

  it('supports symbolic and keyword boolean operators', () => {
    const symbolic = evaluateGroupFormula(
      'postCount >= 2 && followerCount >= 10',
      {
        followerCount: 11,
        followingCount: 0,
        postCount: 3,
        accountAgeDays: 20,
        emailVerified: true,
        name: 'Ali',
        handle: 'ali',
      },
    );
    const keyword = evaluateGroupFormula(
      'postCount >= 2 and followerCount >= 10',
      {
        followerCount: 11,
        followingCount: 0,
        postCount: 3,
        accountAgeDays: 20,
        emailVerified: true,
        name: 'Ali',
        handle: 'ali',
      },
    );

    expect(symbolic).toBe(true);
    expect(keyword).toBe(true);
  });
});
