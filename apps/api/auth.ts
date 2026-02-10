/**
 * CLI-only auth configuration for @better-auth/cli schema generation.
 * This file is NOT used at runtime — see src/auth.ts for the runtime factory.
 */
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './src/db/schema';

const sqlite = new Database(':memory:');
const db = drizzle(sqlite);

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema,
  }),
  socialProviders: {
    twitter: {
      clientId: 'placeholder',
      clientSecret: 'placeholder',
    },
  },
  emailAndPassword: {
    enabled: false,
  },
});
