import type { Context } from 'hono';
import {
  devSeedResetResponseSchema,
  type DevSeedResetResponse,
} from '../dev/seed-contract';

const RESET_TABLES = [
  {
    table: 'group_member_index',
    sql: 'DELETE FROM group_member_index',
  },
  {
    table: 'group',
    sql: 'DELETE FROM "group"',
  },
  {
    table: 'x_handle_map',
    sql: 'DELETE FROM x_handle_map',
  },
  {
    table: 'session',
    sql: 'DELETE FROM session',
  },
  {
    table: 'account',
    sql: 'DELETE FROM account',
  },
  {
    table: 'verification',
    sql: 'DELETE FROM verification',
  },
  {
    table: 'user',
    sql: 'DELETE FROM user',
  },
];

function readStringField(row: unknown, key: string): string | undefined {
  if (typeof row !== 'object' || row === null) {
    return undefined;
  }

  const value = Reflect.get(row, key);
  return typeof value === 'string' ? value : undefined;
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

  const userIds: string[] = [];
  if (existingTables.has('user')) {
    const userIdResult = await c.env.DB.prepare('SELECT id FROM user').all();
    for (const row of userIdResult.results) {
      const id = readStringField(row, 'id');
      if (!id) {
        continue;
      }

      userIds.push(id);
    }
  }

  const postIds = new Set<string>();
  for (const userId of userIds) {
    const userStub = c.env.DURABLE_USER.getByName(userId);
    const result = await userStub.resetForDev();
    for (const postId of result.postIds) {
      postIds.add(postId);
    }
  }

  for (const postId of postIds) {
    const postStub = c.env.DURABLE_POST.getByName(postId);
    await postStub.deletePost();
  }

  const tablesCleared: Array<{ table: string; deletedRows: number }> = [];
  for (const table of RESET_TABLES) {
    if (!existingTables.has(table.table)) {
      continue;
    }

    const result = await c.env.DB.prepare(table.sql).run();
    tablesCleared.push({
      table: table.table,
      deletedRows: Number(result.meta.changes ?? 0),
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
