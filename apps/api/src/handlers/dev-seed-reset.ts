import type { Context } from 'hono';
import {
  devSeedResetResponseSchema,
  type DevSeedResetResponse,
} from '../dev/seed-contract';

const DELETE_USER_BATCH_SIZE = 50;

function readStringField(row: unknown, key: string): string | undefined {
  if (typeof row !== 'object' || row === null) {
    return undefined;
  }

  const value = Reflect.get(row, key);
  return typeof value === 'string' ? value : undefined;
}

// Security: Allowlist of valid tables and columns for dynamic SQL
const ALLOWED_TABLES = ['x_handle_map', 'user'] as const;
const ALLOWED_COLUMNS = ['user_id', 'id'] as const;

async function deleteRowsByUserIds(
  db: D1Database,
  table: 'x_handle_map' | 'user',
  userIdColumn: 'user_id' | 'id',
  userIds: string[],
): Promise<number> {
  // Security: Validate table and column against allowlist
  if (!ALLOWED_TABLES.includes(table)) {
    throw new Error(`Invalid table: ${table}`);
  }
  if (!ALLOWED_COLUMNS.includes(userIdColumn)) {
    throw new Error(`Invalid column: ${userIdColumn}`);
  }

  if (userIds.length === 0) {
    return 0;
  }

  let deletedRows = 0;
  for (let index = 0; index < userIds.length; index += DELETE_USER_BATCH_SIZE) {
    const batch = userIds.slice(index, index + DELETE_USER_BATCH_SIZE);
    const placeholders = batch.map(() => '?').join(', ');
    const statement = `DELETE FROM ${table} WHERE ${userIdColumn} IN (${placeholders})`;
    const result = await db.prepare(statement).bind(...batch).run();
    deletedRows += Number(result.meta.changes ?? 0);
  }

  return deletedRows;
}

export async function handleDevSeedReset(c: Context<{ Bindings: Env }>) {
  const existingTableResult = await c.env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  const existingTables = new Set<string>();

  for (const row of existingTableResult.results) {
    const name = readStringField(row, 'name');
    if (!name) {
      continue;
    }

    existingTables.add(name);
  }

  const realUserIds = new Set<string>();
  if (existingTables.has('account')) {
    const realUserIdResult = await c.env.DB.prepare('SELECT DISTINCT user_id FROM account').all();
    for (const row of realUserIdResult.results) {
      const userId = readStringField(row, 'user_id');
      if (!userId) {
        continue;
      }

      realUserIds.add(userId);
    }
  }

  const seedUserIds: string[] = [];
  if (existingTables.has('user')) {
    const userIdResult = await c.env.DB.prepare('SELECT id FROM user').all();
    for (const row of userIdResult.results) {
      const id = readStringField(row, 'id');
      if (!id || realUserIds.has(id)) {
        continue;
      }

      seedUserIds.push(id);
    }
  }

  const postIds = new Set<string>();
  for (const userId of seedUserIds) {
    const userStub = c.env.DURABLE_USER.getByName(userId);
    const result = await userStub.resetForDev();
    for (const postId of result.postIds) {
      postIds.add(postId);
    }
  }

  for (const userId of realUserIds) {
    const userStub = c.env.DURABLE_USER.getByName(userId);
    const result = await userStub.resetRelationshipsForDev();
    for (const postId of result.postIds) {
      postIds.add(postId);
    }
  }

  for (const postId of postIds) {
    const postStub = c.env.DURABLE_POST.getByName(postId);
    await postStub.deletePost();
  }

  const tablesCleared: Array<{ table: string; deletedRows: number }> = [];
  if (existingTables.has('group_member_index')) {
    const result = await c.env.DB.prepare('DELETE FROM group_member_index').run();
    tablesCleared.push({
      table: 'group_member_index',
      deletedRows: Number(result.meta.changes ?? 0),
    });
  }

  if (existingTables.has('group')) {
    const result = await c.env.DB.prepare('DELETE FROM "group"').run();
    tablesCleared.push({
      table: 'group',
      deletedRows: Number(result.meta.changes ?? 0),
    });
  }

  if (existingTables.has('x_handle_map')) {
    const deletedRows = await deleteRowsByUserIds(c.env.DB, 'x_handle_map', 'user_id', seedUserIds);
    tablesCleared.push({
      table: 'x_handle_map',
      deletedRows,
    });
  }

  if (existingTables.has('user')) {
    const deletedRows = await deleteRowsByUserIds(c.env.DB, 'user', 'id', seedUserIds);
    tablesCleared.push({
      table: 'user',
      deletedRows,
    });
  }

  const payload = {
    ok: true,
    summary: {
      tablesCleared,
    },
  } satisfies DevSeedResetResponse;

  const parsedPayload = devSeedResetResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid reset response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
