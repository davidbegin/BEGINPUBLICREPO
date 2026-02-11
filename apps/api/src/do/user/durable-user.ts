import { DurableObject } from 'cloudflare:workers';
import { User } from 'better-auth';
import { eq } from 'drizzle-orm';
import { drizzle, type DrizzleSqliteDODatabase } from 'drizzle-orm/durable-sqlite';
import { migrate } from 'drizzle-orm/durable-sqlite/migrator';
import migrations from './drizzle/migrations';
import {
  feedTable,
  followerTable,
  followingTable,
  postTable,
  type InsertFeed,
  type InsertPost,
  type SelectFeed,
  type SelectFollower,
  type SelectFollowing,
  type SelectPost,
} from './drizzle/schema';

type DurableUserNamespaceEnv = {
  DURABLE_USER: DurableObjectNamespace<DurableUser>;
};

export class DurableUser extends DurableObject {
  private user: User | undefined;
  private db: DrizzleSqliteDODatabase<typeof import('./drizzle/schema')>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.db = drizzle(ctx.storage, {
      schema: { postTable, feedTable, followerTable, followingTable },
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
    this.ctx.storage.kv.put('user', user);
    this.user = user;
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

  async removeFollower(followerId: string): Promise<void> {
    await this.db.delete(followerTable).where(eq(followerTable.followerId, followerId));
  }

  async getFollowers(): Promise<SelectFollower[]> {
    return this.db.select().from(followerTable);
  }

  /** Returns true if the following was newly inserted, false if already existed. */
  async followUserByID(followingId: string) {
    const userToFollow = this.env.DURABLE_USER.getByName(followingId);
    if (!userToFollow) {
      throw new Error(`User ${followingId} not found`);
    }

    const workflowInstance = await this.env.FOLLOW_USER_WORKFLOW.create({
      id: `follow-user-${this.user!.id}-${followingId}`,
      params: {
        followerId: this.user!.id,
        followeeId: followingId,
      },
    });

    return { workflowInstanceId: workflowInstance.id };
  }

  async removeFollowing(followingId: string): Promise<void> {
    await this.db.delete(followingTable).where(eq(followingTable.followingId, followingId));
  }

  async getFollowing(): Promise<SelectFollowing[]> {
    return this.db.select().from(followingTable);
  }

  async getStoredUser(): Promise<User | undefined> {
    if (!this.user) {
      this.user = this.ctx.storage.kv.get('user');
    }

    return this.user;
  }

  private async migrate() {
    await migrate(this.db, migrations);
  }
}
