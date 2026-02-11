import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const groupMetaTable = sqliteTable('group_meta', {
  groupId: text('group_id').primaryKey(),
  type: text('type', { enum: ['open_invite', 'formula', 'exclusive'] }).notNull(),
  status: text('status', { enum: ['active', 'archived'] }).notNull().default('active'),
  name: text('name').notNull(),
  description: text('description'),
  ownerUserId: text('owner_user_id'),
  formulaJson: text('formula_json'),
  formulaVersion: integer('formula_version').notNull().default(1),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
});

export const groupMemberTable = sqliteTable('group_member', {
  userId: text('user_id').primaryKey(),
  source: text('source', { enum: ['manual', 'formula'] }).notNull(),
  joinedAt: integer('joined_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
});

export const groupPotentialMemberTable = sqliteTable('group_potential_member', {
  userId: text('user_id').primaryKey(),
  inviterUserId: text('inviter_user_id').notNull(),
  status: text('status', { enum: ['pending', 'accepted', 'rejected'] })
    .notNull()
    .default('pending'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
  respondedAt: integer('responded_at', { mode: 'timestamp_ms' }),
});

export const groupEvalCursorTable = sqliteTable('group_eval_cursor', {
  cursorKey: text('cursor_key').primaryKey(),
  cursorValue: text('cursor_value'),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(cast(unixepoch() * 1000 as integer))`),
});

export type SelectGroupMeta = typeof groupMetaTable.$inferSelect;
export type InsertGroupMeta = typeof groupMetaTable.$inferInsert;
export type SelectGroupMember = typeof groupMemberTable.$inferSelect;
export type InsertGroupMember = typeof groupMemberTable.$inferInsert;
export type SelectGroupPotentialMember = typeof groupPotentialMemberTable.$inferSelect;
export type InsertGroupPotentialMember = typeof groupPotentialMemberTable.$inferInsert;
