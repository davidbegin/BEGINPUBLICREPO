import { DurableObject } from "cloudflare:workers";
import { User } from "better-auth";
import { and, desc, eq, lt, or, sql } from "drizzle-orm";
import {
  drizzle,
  type DrizzleSqliteDODatabase,
} from "drizzle-orm/durable-sqlite";
import { migrate } from "drizzle-orm/durable-sqlite/migrator";
import type { GroupType } from "@real-humans/domain/groups";
import type { ProfileTheme } from "@real-humans/domain/theme";
import migrations from "./drizzle/migrations";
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
} from "./drizzle/schema";

type DurableUserNamespaceEnv = {
  DURABLE_USER: DurableObjectNamespace<DurableUser>;
};

const POST_COOLDOWN_MS = 5_000;
const THEME_COOLDOWN_MS = 900_000;
const TOP_FRIENDS_MAX_COUNT = 4;
const TOP_FRIENDS_KV_KEY = "top_friends";

type TopFriendRank = 1 | 2 | 3 | 4;

export type TopFriend = {
  rank: TopFriendRank;
  userId: string;
};

export type AddTopFriendResult =
  | {
      ok: true;
      topFriends: TopFriend[];
    }
  | {
      ok: false;
      error:
        | "cannot_add_self"
        | "must_be_mutual_followers"
        | "already_top_friend"
        | "top_friends_list_full";
    };

export type ReorderTopFriendsResult =
  | {
      ok: true;
      topFriends: TopFriend[];
    }
  | {
      ok: false;
      error:
        | "invalid_rank_count"
        | "duplicate_user_ids"
        | "contains_unknown_user";
    };

type DurableStoredUser = User & {
  lastPostTime?: number;
  lastThemeTime?: number;
};

export class DurableUser extends DurableObject {
  private user: DurableStoredUser | undefined;
  private db: DrizzleSqliteDODatabase<typeof import("./drizzle/schema")>;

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
      this.user = this.ctx.storage.kv.get("user");
      await this.migrate();
    });
  }

  static async getUsers(
    env: DurableUserNamespaceEnv,
    userIds: string[],
  ): Promise<DurableStoredUser[]> {
    const results = await Promise.allSettled(
      userIds.map(async (userId) => {
        const stub = env.DURABLE_USER.getByName(userId);
        return stub.getStoredUser();
      }),
    );

    return results.flatMap((result) => {
      if (result.status !== "fulfilled") {
        return [];
      }

      const user = result.value;
      return user ? [user] : [];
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

    this.ctx.storage.kv.put("user", nextUser);
    this.user = nextUser;
  }

  async reservePostCooldown(): Promise<{
    allowed: boolean;
    lastPostTime: number | null;
    retryAfterMs: number;
  }> {
    const storedUser = await this.getStoredUser();
    if (!storedUser) {
      throw new Error("DurableUser not initialized");
    }

    const now = Date.now();
    const lastPostTime = storedUser.lastPostTime;

    if (typeof lastPostTime === "number") {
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
    this.ctx.storage.kv.put("user", nextUser);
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

  async getFollowersPaginated(
    cursor: { timestamp: number; id: string } | null,
    limit: number = 20,
  ): Promise<SelectFollower[]> {
    const safeLimit = Math.min(limit, 1000);

    if (!cursor) {
      return this.db
        .select()
        .from(followerTable)
        .orderBy(desc(followerTable.timestamp), desc(followerTable.followerId))
        .limit(safeLimit);
    }

    const cursorDate = new Date(cursor.timestamp * 1000);
    return this.db
      .select()
      .from(followerTable)
      .where(
        or(
          lt(followerTable.timestamp, cursorDate),
          and(
            eq(followerTable.timestamp, cursorDate),
            lt(followerTable.followerId, cursor.id),
          ),
        ),
      )
      .orderBy(desc(followerTable.timestamp), desc(followerTable.followerId))
      .limit(safeLimit);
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

  async hasFollower(userId: string): Promise<boolean> {
    const result = await this.db
      .select()
      .from(followerTable)
      .where(eq(followerTable.followerId, userId))
      .limit(1);
    return result.length > 0;
  }

  async getFollowing(): Promise<SelectFollowing[]> {
    return this.db.select().from(followingTable);
  }

  async getFollowingPaginated(
    cursor: { timestamp: number; id: string } | null,
    limit: number = 20,
  ): Promise<SelectFollowing[]> {
    const safeLimit = Math.min(limit, 1000);

    if (!cursor) {
      return this.db
        .select()
        .from(followingTable)
        .orderBy(desc(followingTable.timestamp), desc(followingTable.followingId))
        .limit(safeLimit);
    }

    const cursorDate = new Date(cursor.timestamp * 1000);
    return this.db
      .select()
      .from(followingTable)
      .where(
        or(
          lt(followingTable.timestamp, cursorDate),
          and(
            eq(followingTable.timestamp, cursorDate),
            lt(followingTable.followingId, cursor.id),
          ),
        ),
      )
      .orderBy(desc(followingTable.timestamp), desc(followingTable.followingId))
      .limit(safeLimit);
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
      throw new Error("DurableUser not initialized");
    }

    const now = Date.now();
    const lastThemeTime = storedUser.lastThemeTime;

    if (typeof lastThemeTime === "number") {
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
    this.ctx.storage.kv.put("user", nextUser);
    this.user = nextUser;

    return {
      allowed: true,
      lastThemeTime: now,
      retryAfterMs: 0,
    };
  }

  async getTheme(): Promise<ProfileTheme | null> {
    return this.ctx.storage.kv.get("theme") ?? null;
  }

  async setTheme(theme: ProfileTheme): Promise<void> {
    this.ctx.storage.kv.put("theme", theme);
  }

  async getTopFriends(): Promise<TopFriend[]> {
    return this.readTopFriends();
  }

  async addTopFriend(userId: string): Promise<AddTopFriendResult> {
    const currentUserId = this.getCurrentUserId();
    if (userId === currentUserId) {
      return {
        ok: false,
        error: "cannot_add_self",
      };
    }

    const topFriends = this.readTopFriends();
    if (topFriends.length >= TOP_FRIENDS_MAX_COUNT) {
      return {
        ok: false,
        error: "top_friends_list_full",
      };
    }

    if (topFriends.some((topFriend) => topFriend.userId === userId)) {
      return {
        ok: false,
        error: "already_top_friend",
      };
    }

    const [currentHas, targetHas] = await Promise.all([
      this.hasFollower(userId),
      this.env.DURABLE_USER.getByName(userId).hasFollower(currentUserId),
    ]);

    if (!currentHas || !targetHas) {
      return {
        ok: false,
        error: "must_be_mutual_followers",
      };
    }

    topFriends.push({
      rank: this.toTopFriendRank(topFriends.length + 1),
      userId,
    });
    this.writeTopFriends(topFriends);

    return {
      ok: true,
      topFriends,
    };
  }

  async removeTopFriend(userId: string): Promise<TopFriend[]> {
    const topFriends = this.readTopFriends();
    const filtered = topFriends.filter(
      (topFriend) => topFriend.userId !== userId,
    );
    const normalized = this.normalizeTopFriends(filtered);
    this.writeTopFriends(normalized);
    return normalized;
  }

  async reorderTopFriends(userIds: string[]): Promise<ReorderTopFriendsResult> {
    const currentTopFriends = this.readTopFriends();
    const currentUserIds = currentTopFriends.map(
      (topFriend) => topFriend.userId,
    );

    if (userIds.length !== currentUserIds.length) {
      return {
        ok: false,
        error: "invalid_rank_count",
      };
    }

    const uniqueIds = [...new Set(userIds)];
    if (uniqueIds.length !== userIds.length) {
      return {
        ok: false,
        error: "duplicate_user_ids",
      };
    }

    const currentSet = new Set(currentUserIds);
    const hasUnknownUser = userIds.some((userId) => !currentSet.has(userId));
    if (hasUnknownUser) {
      return {
        ok: false,
        error: "contains_unknown_user",
      };
    }

    const newTop = userIds.map((userId, index) => ({
      rank: this.toTopFriendRank(index + 1),
      userId,
    }));
    this.writeTopFriends(newTop);

    return {
      ok: true,
      topFriends: newTop,
    };
  }

  async getStoredUser(): Promise<DurableStoredUser | undefined> {
    if (!this.user) {
      this.user = this.ctx.storage.kv.get("user");
    }

    return this.user as DurableStoredUser;
  }

  async resetForDev(): Promise<{ postIds: string[] }> {
    const posts = await this.listPosts();

    await Promise.all([
      this.db.delete(postTable),
      this.db.delete(feedTable),
      this.db.delete(followerTable),
      this.db.delete(followingTable),
      this.db.delete(pendingGroupInvitationTable),
    ]);

    this.ctx.storage.kv.delete("theme");
    this.ctx.storage.kv.delete(TOP_FRIENDS_KV_KEY);
    this.ctx.storage.kv.delete("user");
    this.user = undefined;

    return {
      postIds: posts.map((post) => post.postId),
    };
  }

  async resetRelationshipsForDev(): Promise<{ postIds: string[] }> {
    const posts = await this.listPosts();
    await Promise.all([
      this.db.delete(postTable),
      this.db.delete(feedTable),
      this.db.delete(followerTable),
      this.db.delete(followingTable),
      this.db.delete(pendingGroupInvitationTable),
    ]);

    this.ctx.storage.kv.delete(TOP_FRIENDS_KV_KEY);

    return {
      postIds: posts.map((post) => post.postId),
    };
  }

  private async migrate() {
    await migrate(this.db, migrations);
  }

  private readTopFriends(): TopFriend[] {
    const storedTopFriends =
      this.ctx.storage.kv.get<TopFriend[]>(TOP_FRIENDS_KV_KEY);
    if (!storedTopFriends) {
      return [];
    }
    return storedTopFriends;
  }

  private writeTopFriends(topFriends: TopFriend[]): void {
    this.ctx.storage.kv.put(
      TOP_FRIENDS_KV_KEY,
      this.normalizeTopFriends(topFriends),
    );
  }

  private normalizeTopFriends(topFriends: TopFriend[]): TopFriend[] {
    return topFriends
      .slice(0, TOP_FRIENDS_MAX_COUNT)
      .map((topFriend) => topFriend.userId)
      .filter((userId, index, userIds) => userIds.indexOf(userId) === index)
      .map((userId, index) => ({
        rank: this.toTopFriendRank(index + 1),
        userId,
      }));
  }

  private toTopFriendRank(value: number): TopFriendRank {
    if (value === 1) {
      return 1;
    }

    if (value === 2) {
      return 2;
    }

    if (value === 3) {
      return 3;
    }

    if (value === 4) {
      return 4;
    }

    throw new Error(`Invalid top friend rank: ${value}`);
  }

  private getCurrentUserId(): string {
    if (!this.user) {
      this.user = this.ctx.storage.kv.get("user");
    }

    if (!this.user) {
      throw new Error("DurableUser not initialized");
    }

    return this.user.id;
  }
}
