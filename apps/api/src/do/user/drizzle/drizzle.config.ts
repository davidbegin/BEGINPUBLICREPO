import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/do/user/drizzle/schema.ts',
  out: './src/do/user/drizzle/migrations',
});
