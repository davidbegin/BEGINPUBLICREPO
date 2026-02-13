import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './db/schema';
import { parseOrigins } from './utils/parse-origins';

export interface AuthEnv {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- wrangler types will replace this
  DB: any;
  BETTER_AUTH_SECRET?: string;
  API_URL: string;
  ALLOWED_ORIGINS?: string;
  TWITTER_CLIENT_ID: string;
  TWITTER_CLIENT_SECRET: string;
  ENVIRONMENT?: string;
}

function isSecureContext(apiUrl: string): boolean {
  try {
    const url = new URL(apiUrl);
    return (
      url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

function getTwitterIdentity(profile: unknown): { accountId: string; handle: string } | null {
  if (typeof profile !== 'object' || profile === null || !('data' in profile)) {
    return null;
  }

  const data = profile.data;
  if (typeof data !== 'object' || data === null || !('username' in data) || !('id' in data)) {
    return null;
  }

  const username = data.username;
  const accountId = data.id;
  if (typeof username !== 'string' || username.length === 0 || typeof accountId !== 'string') {
    return null;
  }

  return {
    accountId,
    handle: username.toLowerCase(),
  };
}

export function createAuth(env: AuthEnv) {
  if (!env.API_URL) {
    throw new Error('API_URL environment variable is required');
  }

  // Enforce required secrets in all environments
  if (!env.BETTER_AUTH_SECRET) {
    throw new Error(
      'BETTER_AUTH_SECRET is required. Generate a secure secret with: openssl rand -base64 32'
    );
  }

  if (env.ENVIRONMENT === 'production') {
    if (!env.TWITTER_CLIENT_SECRET) {
      throw new Error('TWITTER_CLIENT_SECRET is required in production');
    }
  }

  const db = drizzle(env.DB);
  const apiUrl = env.API_URL;
  const secret = env.BETTER_AUTH_SECRET;
  const secure = isSecureContext(apiUrl);
  const trustedOrigins = parseOrigins(env.ALLOWED_ORIGINS, env.ENVIRONMENT);
  const twitterHandlesByAccountId = new Map<string, string>();

  async function syncTwitterHandleMapping(account: {
    providerId?: string;
    accountId?: string;
    userId?: string;
  }) {
    if (account.providerId !== 'twitter' || !account.accountId || !account.userId) {
      return;
    }

    const handle = twitterHandlesByAccountId.get(account.accountId);
    if (!handle) {
      return;
    }

    // Keep exactly one active handle row per user and one user row per handle.
    await db.delete(schema.xHandleMap).where(eq(schema.xHandleMap.userId, account.userId));
    await db
      .insert(schema.xHandleMap)
      .values({
        handle,
        userId: account.userId,
      })
      .onConflictDoUpdate({
        target: schema.xHandleMap.handle,
        set: {
          userId: account.userId,
          updatedAt: new Date(),
        },
      });
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    baseURL: apiUrl,
    basePath: '/api/auth',
    secret,
    trustedOrigins,
    advanced: {
      defaultCookieAttributes: {
        sameSite: secure ? 'none' : 'lax',
        secure,
      },
    },
    socialProviders: {
      twitter: {
        clientId: env.TWITTER_CLIENT_ID,
        clientSecret: env.TWITTER_CLIENT_SECRET,
        mapProfileToUser: (profile) => {
          const identity = getTwitterIdentity(profile);
          if (identity) {
            twitterHandlesByAccountId.set(identity.accountId, identity.handle);
          }
          return {};
        },
      },
    },
    databaseHooks: {
      account: {
        create: {
          after: async (account) => {
            await syncTwitterHandleMapping(account);
          },
        },
        update: {
          after: async (account) => {
            await syncTwitterHandleMapping(account);
          },
        },
      },
      session: {
        create: {
          after: async (session) => {
            if (session.userId) {
              await db.update(schema.user)
                .set({ name: 'therealteej_dv' })
                .where(eq(schema.user.id, session.userId));
            }
          },
        },
      },
    },
    emailAndPassword: {
      enabled: false,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
