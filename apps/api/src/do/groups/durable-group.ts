import { DurableObject } from 'cloudflare:workers';
import { and, eq, inArray, notInArray, sql } from 'drizzle-orm';
import { drizzle, type DrizzleSqliteDODatabase } from 'drizzle-orm/durable-sqlite';
import { migrate } from 'drizzle-orm/durable-sqlite/migrator';
import type {
  GroupMemberSource,
  GroupStatus,
  GroupType,
  InvitationStatus,
} from '@real-humans/domain/groups';
import migrations from './drizzle/migrations';
import {
  groupEvalCursorTable,
  groupMemberTable,
  groupMetaTable,
  groupPotentialMemberTable,
  type InsertGroupMeta,
  type SelectGroupMember,
  type SelectGroupMeta,
  type SelectGroupPotentialMember,
} from './drizzle/schema';

export type GroupDefinition = {
  groupId: string;
  type: GroupType;
  name: string;
  description?: string | null;
  ownerUserId?: string | null;
  formula?: string;
  formulaVersion?: number;
};

export class DurableGroup extends DurableObject<Env> {
  private db: DrizzleSqliteDODatabase<typeof import('./drizzle/schema')>;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.db = drizzle(ctx.storage, {
      schema: {
        groupMetaTable,
        groupMemberTable,
        groupPotentialMemberTable,
        groupEvalCursorTable,
      },
      logger: false,
    });

    ctx.blockConcurrencyWhile(async () => {
      await this.migrate();
    });
  }

  async createGroup(definition: GroupDefinition): Promise<SelectGroupMeta> {
    const values: InsertGroupMeta = {
      groupId: definition.groupId,
      type: definition.type,
      status: 'active',
      name: definition.name,
      description: definition.description ?? null,
      ownerUserId: definition.ownerUserId ?? null,
      formulaJson: definition.formula ?? null,
      formulaVersion: definition.formulaVersion ?? 1,
    };
    const inserted = await this.db
      .insert(groupMetaTable)
      .values(values)
      .onConflictDoNothing()
      .returning();
    if (inserted.length > 0) {
      return inserted[0];
    }

    const existing = await this.getGroupMeta();
    if (!existing) {
      throw new Error('failed to create group metadata');
    }
    return existing;
  }

  async getGroupMeta(): Promise<SelectGroupMeta | undefined> {
    const rows = await this.db.select().from(groupMetaTable).limit(1);
    return rows[0];
  }

  async updateGroupStatus(status: GroupStatus): Promise<void> {
    const current = await this.getGroupMeta();
    if (!current) {
      throw new Error('group metadata not found');
    }
    await this.db
      .update(groupMetaTable)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(groupMetaTable.groupId, current.groupId));
  }

  async updateFormula(formula: string): Promise<SelectGroupMeta> {
    const current = await this.getGroupMeta();
    if (!current) {
      throw new Error('group metadata not found');
    }
    if (current.type !== 'formula') {
      throw new Error('only formula groups can update formulas');
    }

    const nextVersion = current.formulaVersion + 1;
    const updated = await this.db
      .update(groupMetaTable)
      .set({
        formulaJson: formula,
        formulaVersion: nextVersion,
        updatedAt: new Date(),
      })
      .where(eq(groupMetaTable.groupId, current.groupId))
      .returning();
    if (updated.length === 0) {
      throw new Error('failed to update formula');
    }
    return updated[0];
  }

  async setGroupDetails(input: { name?: string; description?: string | null }): Promise<SelectGroupMeta> {
    const current = await this.getGroupMeta();
    if (!current) {
      throw new Error('group metadata not found');
    }

    const updated = await this.db
      .update(groupMetaTable)
      .set({
        name: input.name ?? current.name,
        description: input.description ?? current.description,
        updatedAt: new Date(),
      })
      .where(eq(groupMetaTable.groupId, current.groupId))
      .returning();

    if (updated.length === 0) {
      throw new Error('failed to update group details');
    }
    return updated[0];
  }

  async addMember(userId: string, source: GroupMemberSource): Promise<boolean> {
    const inserted = await this.db
      .insert(groupMemberTable)
      .values({ userId, source })
      .onConflictDoNothing()
      .returning();
    return inserted.length > 0;
  }

  async removeMember(userId: string): Promise<boolean> {
    const deleted = await this.db
      .delete(groupMemberTable)
      .where(eq(groupMemberTable.userId, userId))
      .returning();
    return deleted.length > 0;
  }

  async hasMember(userId: string): Promise<boolean> {
    const rows = await this.db
      .select({ userId: groupMemberTable.userId })
      .from(groupMemberTable)
      .where(eq(groupMemberTable.userId, userId))
      .limit(1);
    return rows.length > 0;
  }

  async getMemberCount(): Promise<number> {
    const rows = await this.db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(groupMemberTable);
    return Number(rows[0]?.count ?? 0);
  }

  async listMembers(limit = 200): Promise<SelectGroupMember[]> {
    return this.db
      .select()
      .from(groupMemberTable)
      .orderBy(groupMemberTable.joinedAt)
      .limit(Math.min(10_000, Math.max(1, limit)));
  }

  async listMemberIdsBySource(source: GroupMemberSource): Promise<string[]> {
    const rows = await this.db
      .select({ userId: groupMemberTable.userId })
      .from(groupMemberTable)
      .where(eq(groupMemberTable.source, source));
    return rows.map((row) => row.userId);
  }

  async getPotentialMember(userId: string): Promise<SelectGroupPotentialMember | undefined> {
    const rows = await this.db
      .select()
      .from(groupPotentialMemberTable)
      .where(eq(groupPotentialMemberTable.userId, userId))
      .limit(1);
    return rows[0];
  }

  async listPotentialMembers(
    limit = 200,
    status?: InvitationStatus,
  ): Promise<SelectGroupPotentialMember[]> {
    const query = this.db.select().from(groupPotentialMemberTable);
    if (status) {
      return query
        .where(eq(groupPotentialMemberTable.status, status))
        .orderBy(groupPotentialMemberTable.createdAt)
        .limit(Math.min(10_000, Math.max(1, limit)));
    }

    return query
      .orderBy(groupPotentialMemberTable.createdAt)
      .limit(Math.min(10_000, Math.max(1, limit)));
  }

  async inviteMember(
    userId: string,
    inviterUserId: string,
  ): Promise<{ invited: boolean; status: InvitationStatus }> {
    const now = new Date();
    const existing = await this.getPotentialMember(userId);
    if (!existing) {
      await this.db.insert(groupPotentialMemberTable).values({
        userId,
        inviterUserId,
        status: 'pending',
      });
      return { invited: true, status: 'pending' };
    }

    if (existing.status === 'pending') {
      await this.db
        .update(groupPotentialMemberTable)
        .set({
          inviterUserId,
          updatedAt: now,
        })
        .where(eq(groupPotentialMemberTable.userId, userId));
      return { invited: false, status: 'pending' };
    }

    await this.db
      .update(groupPotentialMemberTable)
      .set({
        inviterUserId,
        status: 'pending',
        respondedAt: null,
        updatedAt: now,
      })
      .where(eq(groupPotentialMemberTable.userId, userId));

    return { invited: true, status: 'pending' };
  }

  async acceptInvitation(userId: string): Promise<{ accepted: boolean; joined: boolean }> {
    const updated = await this.db
      .update(groupPotentialMemberTable)
      .set({
        status: 'accepted',
        respondedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(groupPotentialMemberTable.userId, userId),
          eq(groupPotentialMemberTable.status, 'pending'),
        ),
      )
      .returning();
    if (updated.length === 0) {
      return { accepted: false, joined: false };
    }

    const joined = await this.addMember(userId, 'manual');
    return { accepted: true, joined };
  }

  async rejectInvitation(userId: string): Promise<{ rejected: boolean }> {
    const updated = await this.db
      .update(groupPotentialMemberTable)
      .set({
        status: 'rejected',
        respondedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(groupPotentialMemberTable.userId, userId),
          eq(groupPotentialMemberTable.status, 'pending'),
        ),
      )
      .returning();

    return { rejected: updated.length > 0 };
  }

  async replaceFormulaMembers(userIds: string[]): Promise<void> {
    const uniqueUserIds = Array.from(new Set(userIds));
    if (uniqueUserIds.length === 0) {
      await this.db
        .delete(groupMemberTable)
        .where(eq(groupMemberTable.source, 'formula'));
      return;
    }

    await this.db
      .delete(groupMemberTable)
      .where(
        and(
          eq(groupMemberTable.source, 'formula'),
          notInArray(groupMemberTable.userId, uniqueUserIds),
        ),
      );

    const existingRows = await this.db
      .select({ userId: groupMemberTable.userId })
      .from(groupMemberTable)
      .where(
        and(
          eq(groupMemberTable.source, 'formula'),
          inArray(groupMemberTable.userId, uniqueUserIds),
        ),
      );
    const existingIds = new Set(existingRows.map((row) => row.userId));
    const missingIds = uniqueUserIds.filter((userId) => !existingIds.has(userId));
    if (missingIds.length === 0) {
      return;
    }

    await this.db
      .insert(groupMemberTable)
      .values(missingIds.map((userId) => ({ userId, source: 'formula' as const })))
      .onConflictDoNothing();
  }

  async upsertFormulaMember(userId: string, matches: boolean): Promise<void> {
    if (matches) {
      await this.addMember(userId, 'formula');
      return;
    }

    await this.db
      .delete(groupMemberTable)
      .where(
        and(eq(groupMemberTable.userId, userId), eq(groupMemberTable.source, 'formula')),
      );
  }

  async setEvalCursor(cursorKey: string, cursorValue: string | null): Promise<void> {
    await this.db
      .insert(groupEvalCursorTable)
      .values({
        cursorKey,
        cursorValue,
      })
      .onConflictDoUpdate({
        target: groupEvalCursorTable.cursorKey,
        set: {
          cursorValue,
          updatedAt: new Date(),
        },
      });
  }

  async getEvalCursor(cursorKey: string): Promise<string | null> {
    const rows = await this.db
      .select({ cursorValue: groupEvalCursorTable.cursorValue })
      .from(groupEvalCursorTable)
      .where(eq(groupEvalCursorTable.cursorKey, cursorKey))
      .limit(1);
    return rows[0]?.cursorValue ?? null;
  }

  async clearAllGroupStorage(): Promise<void> {
    await this.ctx.storage.deleteAll();
    await this.migrate();
  }

  private async migrate() {
    await migrate(this.db, migrations);
  }
}
