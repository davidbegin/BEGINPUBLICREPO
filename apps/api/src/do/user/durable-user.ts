import { DurableObject } from 'cloudflare:workers';
import { User } from 'better-auth';
import { eq, sql } from 'drizzle-orm';
import { drizzle, type DrizzleSqliteDODatabase } from 'drizzle-orm/durable-sqlite';
import { migrate } from 'drizzle-orm/durable-sqlite/migrator';
import type { GroupType } from '@real-humans/domain/groups';
import type { ProfileTheme } from '@real-humans/domain/theme';
import migrations from './drizzle/migrations';
import {
  feedTable,
  followerTable,
  followingTable,
  pendingGroupInvitationTable,
  postTable,
  type InsertFeed,
  type InsertPost,
  type SelectFeed,
  type SelectFollower,
  type SelectFollowing,
  type SelectPendingGroupInvitation,
  type SelectPost,
} from './drizzle/schema';

type DurableUserNamespaceEnv = {
  DURABLE_USER: DurableObjectNamespace<DurableUser>;
};

const POST_COOLDOWN_MS = 5_000;
const THEME_COOLDOWN_MS = 900_000;

type DurableStoredUser = User & {
  lastPostTime?: number;
  lastThemeTime?: number;
};

export class DurableUser extends DurableObject {
  private user: DurableStoredUser | undefined;
  private db: DrizzleSqliteDODatabase<typeof import('./drizzle/schema')>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.db = drizzle(ctx.storage, {
      schema: {
        postTable,
        feedTable,
        followerTable,
        followingTable,
        pendingGroupInvitationTable,
      },
      logger: false,
    });

    ctx.blockConcurrencyWhile(async () => {
      this.user = this.ctx.storage.kv.get('user');
      await this.migrate();
    });
  }

  static async getUser(env: DurableUserNamespaceEnv, user: User) {
    const u = env.DURABLE_USER.getByName(user.id);
    await u.createUser(user);
    return u;
  }

  async createUser(user: User) {
    const existing = await this.getStoredUser();
    const nextUser: DurableStoredUser = {
      ...user,
      lastPostTime: existing?.lastPostTime,
      lastThemeTime: existing?.lastThemeTime,
    };

    this.ctx.storage.kv.put('user', nextUser);
    this.user = nextUser;
  }

  async reservePostCooldown(): Promise<{
    allowed: boolean;
    lastPostTime: number | null;
    retryAfterMs: number;
  }> {
    const storedUser = await this.getStoredUser();
    if (!storedUser) {
      throw new Error('DurableUser not initialized');
    }

    const now = Date.now();
    const lastPostTime = storedUser.lastPostTime;

    if (typeof lastPostTime === 'number') {
      const elapsedMs = now - lastPostTime;
      if (elapsedMs < POST_COOLDOWN_MS) {
        return {
          allowed: false,
          lastPostTime,
          retryAfterMs: POST_COOLDOWN_MS - elapsedMs,
        };
      }
    }

    const nextUser: DurableStoredUser = {
      ...storedUser,
      lastPostTime: now,
    };
    this.ctx.storage.kv.put('user', nextUser);
    this.user = nextUser;

    return {
      allowed: true,
      lastPostTime: now,
      retryAfterMs: 0,
    };
  }

  async createPost(post: InsertPost): Promise<void> {
    await this.db.insert(postTable).values(post).onConflictDoNothing();
  }

  async listPosts(): Promise<SelectPost[]> {
    return this.db.select().from(postTable);
  }

  /** Removes a post reference. Used by workflow rollback. */
  async removePost(postId: string): Promise<void> {
    await this.db.delete(postTable).where(eq(postTable.postId, postId));
  }

  /** Adds a post reference to this user's feed. Idempotent. */
  async addToFeed(feed: InsertFeed): Promise<void> {
    await this.db.insert(feedTable).values(feed).onConflictDoNothing();
  }

  /** Removes a post reference from this user's feed. */
  async removeFromFeed(postId: string): Promise<void> {
    await this.db.delete(feedTable).where(eq(feedTable.postId, postId));
  }

  async listFeed(): Promise<SelectFeed[]> {
    return this.db.select().from(feedTable);
  }

  /** Returns true if the follower was newly inserted, false if already existed. */
  async insertFollowerUserId(followerId: string): Promise<boolean> {
    const result = await this.db
      .insert(followerTable)
      .values({ followerId })
      .onConflictDoNothing()
      .returning();
    return result.length > 0;
  }

  /**
   * Directly inserts a following-row into this user's DurableUser SQLite table.
   * This is a low-level DB mutation used by workflows, not a workflow trigger.
   */
  async insertFollowingUserId(followingId: string): Promise<boolean> {
    const result = await this.db
      .insert(followingTable)
      .values({ followingId })
      .onConflictDoNothing()
      .returning();
    return result.length > 0;
  }

  async removeFollower(followerId: string): Promise<boolean> {
    const result = await this.db
      .delete(followerTable)
      .where(eq(followerTable.followerId, followerId))
      .returning();
    return result.length > 0;
  }

  async getFollowers(): Promise<SelectFollower[]> {
    return this.db.select().from(followerTable);
  }

  async getFollowerStats(viewerId?: string): Promise<{
    followerCount: number;
    followingCount: number;
    viewerIsFollowing: boolean;
  }> {
    const followerCountResult = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(followerTable);
    const followingCountResult = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(followingTable);

    let viewerIsFollowing = false;
    if (viewerId) {
      const viewerFollowEdge = await this.db
        .select({ followerId: followerTable.followerId })
        .from(followerTable)
        .where(eq(followerTable.followerId, viewerId))
        .limit(1);
      viewerIsFollowing = viewerFollowEdge.length > 0;
    }

    return {
      followerCount: Number(followerCountResult[0]?.count ?? 0),
      followingCount: Number(followingCountResult[0]?.count ?? 0),
      viewerIsFollowing,
    };
  }

  async getPublicProfileStats(viewerId?: string): Promise<{
    postRefs: SelectPost[];
    followerCount: number;
    followingCount: number;
    viewerIsFollowing: boolean;
  }> {
    const [postRefs, followerStats] = await Promise.all([
      this.listPosts(),
      this.getFollowerStats(viewerId),
    ]);

    return {
      postRefs,
      followerCount: followerStats.followerCount,
      followingCount: followerStats.followingCount,
      viewerIsFollowing: followerStats.viewerIsFollowing,
    };
  }

  /** Returns true if the following was newly inserted, false if already existed. */
  async followUserByID(followingId: string) {
    const currentUserId = this.getCurrentUserId();

    const workflowInstance = await this.env.FOLLOW_USER_WORKFLOW.create({
      params: {
        followerId: currentUserId,
        followeeId: followingId,
      },
    });

    return { workflowInstanceId: workflowInstance.id };
  }

  async unfollowUserByID(followingId: string) {
    const currentUserId = this.getCurrentUserId();

    const workflowInstance = await this.env.UNFOLLOW_USER_WORKFLOW.create({
      params: {
        followerId: currentUserId,
        followeeId: followingId,
      },
    });

    return { workflowInstanceId: workflowInstance.id };
  }

  async removeFollowing(followingId: string): Promise<boolean> {
    const result = await this.db
      .delete(followingTable)
      .where(eq(followingTable.followingId, followingId))
      .returning();
    return result.length > 0;
  }

  async getFollowing(): Promise<SelectFollowing[]> {
    return this.db.select().from(followingTable);
  }

  async upsertPendingGroupInvitation(input: {
    groupId: string;
    groupName: string;
    groupType: GroupType;
    inviterUserId: string;
  }): Promise<void> {
    await this.db
      .insert(pendingGroupInvitationTable)
      .values({
        groupId: input.groupId,
        groupName: input.groupName,
        groupType: input.groupType,
        inviterUserId: input.inviterUserId,
      })
      .onConflictDoUpdate({
        target: pendingGroupInvitationTable.groupId,
        set: {
          groupName: input.groupName,
          groupType: input.groupType,
          inviterUserId: input.inviterUserId,
          updatedAt: new Date(),
        },
      });
  }

  async removePendingGroupInvitation(groupId: string): Promise<boolean> {
    const deleted = await this.db
      .delete(pendingGroupInvitationTable)
      .where(eq(pendingGroupInvitationTable.groupId, groupId))
      .returning();
    return deleted.length > 0;
  }

  async listPendingGroupInvitations(): Promise<SelectPendingGroupInvitation[]> {
    return this.db
      .select()
      .from(pendingGroupInvitationTable)
      .orderBy(pendingGroupInvitationTable.createdAt);
  }

  async reserveThemeCooldown(): Promise<{
    allowed: boolean;
    lastThemeTime: number | null;
    retryAfterMs: number;
  }> {
    const storedUser = await this.getStoredUser();
    if (!storedUser) {
      throw new Error('DurableUser not initialized');
    }

    const now = Date.now();
    const lastThemeTime = storedUser.lastThemeTime;

    if (typeof lastThemeTime === 'number') {
      const elapsedMs = now - lastThemeTime;
      if (elapsedMs < THEME_COOLDOWN_MS) {
        return {
          allowed: false,
          lastThemeTime,
          retryAfterMs: THEME_COOLDOWN_MS - elapsedMs,
        };
      }
    }

    const nextUser: DurableStoredUser = {
      ...storedUser,
      lastThemeTime: now,
    };
    this.ctx.storage.kv.put('user', nextUser);
    this.user = nextUser;

    return {
      allowed: true,
      lastThemeTime: now,
      retryAfterMs: 0,
    };
  }

  async getTheme(): Promise<ProfileTheme | null> {
    return this.ctx.storage.kv.get('theme') ?? null;
  }

  async setTheme(theme: ProfileTheme): Promise<void> {
    this.ctx.storage.kv.put('theme', theme);
  }

  async getStoredUser(): Promise<DurableStoredUser | undefined> {
    if (!this.user) {
      this.user = this.ctx.storage.kv.get('user');
    }

    return this.user;
  }

  private async migrate() {
    await migrate(this.db, migrations);
  }

  private getCurrentUserId(): string {
    if (!this.user) {
      this.user = this.ctx.storage.kv.get('user');
    }

    if (!this.user) {
      throw new Error('DurableUser not initialized');
    }

    return this.user.id;
  }
}
