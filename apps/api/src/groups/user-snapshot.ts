import type { FormulaUserSnapshot } from './formula-engine';

type UserSnapshotBase = {
  userId: string;
  name: string | null;
  emailVerified: boolean;
  createdAtMs: number;
  handle: string | null;
};

export async function buildFormulaUserSnapshot(
  env: Env,
  base: UserSnapshotBase,
): Promise<FormulaUserSnapshot> {
  const stub = env.DURABLE_USER.getByName(base.userId);
  const [posts, followers, following] = await Promise.all([
    stub.listPosts(),
    stub.getFollowers(),
    stub.getFollowing(),
  ]);
  const nowMs = Date.now();
  const accountAgeDays = Math.max(0, Math.floor((nowMs - base.createdAtMs) / 86_400_000));

  return {
    postCount: posts.length,
    followerCount: followers.length,
    followingCount: following.length,
    accountAgeDays,
    emailVerified: base.emailVerified,
    name: base.name,
    handle: base.handle,
  };
}
