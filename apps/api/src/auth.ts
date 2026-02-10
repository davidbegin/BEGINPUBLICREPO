import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './db/schema';

export interface AuthEnv {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- wrangler types will replace this
  DB: any;
  BETTER_AUTH_SECRET: string;
  API_URL?: string;
  ALLOWED_ORIGINS?: string;
  TWITTER_CLIENT_ID: string;
  TWITTER_CLIENT_SECRET: string;
}

function parseOrigins(raw: string | undefined): string[] {
  if (!raw) return ['http://localhost:3000'];
  return raw
    .split(',')
    .map((o) => {
      try {
        return new URL(o.trim()).origin;
      } catch {
        return o.trim();
      }
    })
    .filter(Boolean);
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

export function createAuth(env: AuthEnv) {
  const db = drizzle(env.DB);
  const apiUrl = env.API_URL ?? 'http://localhost:8787';
  const secure = isSecureContext(apiUrl);
  const trustedOrigins = parseOrigins(env.ALLOWED_ORIGINS);

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    baseURL: apiUrl,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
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
      },
    },
    emailAndPassword: {
      enabled: false,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
