import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const postTable = sqliteTable('post', {
  postId: text('post_id').primaryKey(),
  timestamp: integer('timestamp', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const followerTable = sqliteTable('follower', {
  followerId: text('follower_id').primaryKey(),
  timestamp: integer('timestamp', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const followingTable = sqliteTable('following', {
  followingId: text('following_id').primaryKey(),
  timestamp: integer('timestamp', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

/** Feed: post references this user should see (own posts + posts from followed users). */
export const feedTable = sqliteTable('feed', {
  postId: text('post_id').primaryKey(),
  timestamp: integer('timestamp', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type SelectPost = typeof postTable.$inferSelect;
export type InsertPost = typeof postTable.$inferInsert;
export type SelectFeed = typeof feedTable.$inferSelect;
export type InsertFeed = typeof feedTable.$inferInsert;
export type SelectFollower = typeof followerTable.$inferSelect;
export type InsertFollower = typeof followerTable.$inferInsert;
export type SelectFollowing = typeof followingTable.$inferSelect;
export type InsertFollowing = typeof followingTable.$inferInsert;
