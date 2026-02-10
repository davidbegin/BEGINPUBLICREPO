import { DurableObject } from 'cloudflare:workers';
import { User } from 'better-auth';
import { drizzle, type DrizzleSqliteDODatabase } from 'drizzle-orm/durable-sqlite';
import { migrate } from 'drizzle-orm/durable-sqlite/migrator';
import migrations from './drizzle/migrations';
import { postTable, type InsertPost, type SelectPost } from './drizzle/schema';

type DurableUserNamespaceEnv = {
  DURABLE_USER: DurableObjectNamespace<DurableUser>;
};

export class DurableUser extends DurableObject {
  private user: User | undefined;
  private db: DrizzleSqliteDODatabase<typeof import('./drizzle/schema')>;

  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env);
    this.db = drizzle(ctx.storage, { schema: { postTable }, logger: false });

    ctx.blockConcurrencyWhile(async () => {
      this.user = await this.ctx.storage.get('user');
      await this.migrate();
    });
  }

  static async getUser(env: DurableUserNamespaceEnv, user: User) {
    const u = env.DURABLE_USER.getByName(user.id);
    await u.createUser(user);
    return u;
  }

  async createUser(user: User) {
    await this.ctx.storage.put('user', user);
    this.user = user;
  }

  async createPost(post: InsertPost): Promise<void> {
    await this.db.insert(postTable).values(post);
  }

  async listPosts(): Promise<SelectPost[]> {
    return this.db.select().from(postTable);
  }

  async getStoredUser(): Promise<User | undefined> {
    if (!this.user) {
      this.user = await this.ctx.storage.get<User>('user');
    }

    return this.user;
  }

  private async migrate() {
    await migrate(this.db, migrations);
  }
}
