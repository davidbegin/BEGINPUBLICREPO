import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { group, groupMemberIndex, user, xHandleMap } from '../db/schema';

export type GroupRecord = typeof group.$inferSelect;

export function getDb(env: Env) {
  return drizzle(env.DB);
}

export async function getGroupById(env: Env, groupId: string): Promise<GroupRecord | undefined> {
  const db = getDb(env);
  const rows = await db.select().from(group).where(eq(group.id, groupId)).limit(1);
  return rows[0];
}

export async function listGroups(
  env: Env,
  limit: number,
  cursor?: string,
): Promise<{ rows: GroupRecord[]; nextCursor: string | null }> {
  const offset = Number.parseInt(cursor ?? '0', 10);
  const safeOffset = Number.isNaN(offset) ? 0 : Math.max(0, offset);
  const db = getDb(env);
  const rows = await db
    .select()
    .from(group)
    .orderBy(desc(group.createdAt))
    .limit(limit)
    .offset(safeOffset);
  const nextCursor = rows.length === limit ? String(safeOffset + limit) : null;
  return { rows, nextCursor };
}

export async function syncFormulaMembersInD1(
  env: Env,
  groupId: string,
  formulaMemberUserIds: string[],
): Promise<void> {
  const db = getDb(env);
  await db
    .delete(groupMemberIndex)
    .where(and(eq(groupMemberIndex.groupId, groupId), eq(groupMemberIndex.source, 'formula')));

  if (formulaMemberUserIds.length === 0) {
    return;
  }

  await db
    .insert(groupMemberIndex)
    .values(
      formulaMemberUserIds.map((userId) => ({
        groupId,
        userId,
        source: 'formula' as const,
      })),
    )
    .onConflictDoNothing();
}

export async function addManualMemberInD1(env: Env, groupId: string, userId: string): Promise<void> {
  const db = getDb(env);
  await db
    .insert(groupMemberIndex)
    .values({ groupId, userId, source: 'manual' })
    .onConflictDoNothing();
}

export async function removeMemberInD1(env: Env, groupId: string, userId: string): Promise<void> {
  const db = getDb(env);
  await db
    .delete(groupMemberIndex)
    .where(and(eq(groupMemberIndex.groupId, groupId), eq(groupMemberIndex.userId, userId)));
}

export async function updateMemberCount(env: Env, groupId: string, memberCount: number): Promise<void> {
  const db = getDb(env);
  await db
    .update(group)
    .set({
      memberCount,
      updatedAt: new Date(),
    })
    .where(eq(group.id, groupId));
}

export async function readFormulaGroupCandidates(env: Env): Promise<
  Array<{
    userId: string;
    name: string | null;
    emailVerified: boolean;
    createdAtMs: number;
    handle: string | null;
  }>
> {
  const db = getDb(env);
  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      handle: xHandleMap.handle,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(xHandleMap.userId, user.id));

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    emailVerified: row.emailVerified,
    createdAtMs: row.createdAt ? row.createdAt.getTime() : Date.now(),
    handle: row.handle,
  }));
}

export async function listFormulaGroups(env: Env): Promise<GroupRecord[]> {
  const db = getDb(env);
  return db.select().from(group).where(eq(group.type, 'formula'));
}

export async function listGroupIdsForUser(env: Env, userId: string): Promise<string[]> {
  const db = getDb(env);
  const rows = await db
    .select({ groupId: groupMemberIndex.groupId })
    .from(groupMemberIndex)
    .where(eq(groupMemberIndex.userId, userId));
  return rows.map((row) => row.groupId);
}

export async function upsertGroupMetadata(
  env: Env,
  input: {
    id: string;
    type: 'open_invite' | 'formula' | 'exclusive';
    name: string;
    description: string | null;
    ownerUserId: string | null;
    formula: string | null;
    formulaVersion: number;
  },
): Promise<void> {
  const db = getDb(env);
  await db
    .insert(group)
    .values({
      id: input.id,
      type: input.type,
      status: 'active',
      name: input.name,
      description: input.description,
      ownerUserId: input.ownerUserId,
      formula: input.formula,
      formulaVersion: input.formulaVersion,
      memberCount: 0,
    })
    .onConflictDoUpdate({
      target: group.id,
      set: {
        name: input.name,
        description: input.description,
        ownerUserId: input.ownerUserId,
        formula: input.formula,
        formulaVersion: input.formulaVersion,
        updatedAt: new Date(),
      },
    });
}

export async function setGroupFormula(
  env: Env,
  groupId: string,
  formula: string,
  formulaVersion: number,
): Promise<void> {
  const db = getDb(env);
  await db
    .update(group)
    .set({
      formula,
      formulaVersion,
      updatedAt: new Date(),
    })
    .where(and(eq(group.id, groupId), eq(group.type, 'formula')));
}

export async function updateGroupDetails(
  env: Env,
  groupId: string,
  input: {
    name?: string;
    description?: string | null;
  },
): Promise<void> {
  const db = getDb(env);
  const patch: {
    name?: string;
    description?: string | null;
    updatedAt: Date;
  } = {
    updatedAt: new Date(),
  };
  if (typeof input.name === 'string') {
    patch.name = input.name;
  }
  if (input.description !== undefined) {
    patch.description = input.description;
  }
  await db.update(group).set(patch).where(eq(group.id, groupId));
}

export async function listUsersByIds(env: Env, userIds: string[]) {
  if (userIds.length === 0) {
    return [];
  }
  const db = getDb(env);
  return db
    .select({
      id: user.id,
      name: user.name,
      handle: xHandleMap.handle,
    })
    .from(user)
    .leftJoin(xHandleMap, eq(xHandleMap.userId, user.id))
    .where(inArray(user.id, userIds));
}

export async function countGroupMembersInD1(env: Env, groupId: string): Promise<number> {
  const db = getDb(env);
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(groupMemberIndex)
    .where(eq(groupMemberIndex.groupId, groupId));
  return Number(rows[0]?.count ?? 0);
}
