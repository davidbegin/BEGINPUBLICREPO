import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const postTable = sqliteTable('post', {
  postId: text('post_id').primaryKey(),
  timestamp: integer('timestamp', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type SelectPost = typeof postTable.$inferSelect;
export type InsertPost = typeof postTable.$inferInsert;
