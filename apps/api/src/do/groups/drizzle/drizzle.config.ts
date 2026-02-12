import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/do/groups/drizzle/schema.ts',
  out: './src/do/groups/drizzle/migrations',
});
