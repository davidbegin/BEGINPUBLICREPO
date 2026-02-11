import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { groupMemberIndex, user, xHandleMap } from '../db/schema';
import { evaluateParsedGroupFormula } from '../groups/formula-engine';
import { buildFormulaUserSnapshot } from '../groups/user-snapshot';
import {
  countGroupMembersInD1,
  listFormulaGroups,
  removeMemberInD1,
  updateMemberCount,
} from '../groups/group-db';
import { validateGroupFormula } from '../groups/validate-formula';

export type ReconcileUserGroupsParams = {
  userId: string;
};

export class ReconcileUserGroupsWorkflow extends WorkflowEntrypoint<Env, ReconcileUserGroupsParams> {
  async run(event: WorkflowEvent<ReconcileUserGroupsParams>, step: WorkflowStep) {
    const { userId } = event.payload;
    const db = drizzle(this.env.DB);

    const baseUser = await step.do('load user baseline', async () => {
      const rows = await db
        .select({
          userId: user.id,
          name: user.name,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
          handle: xHandleMap.handle,
        })
        .from(user)
        .leftJoin(xHandleMap, eq(xHandleMap.userId, user.id))
        .where(eq(user.id, userId))
        .limit(1);

      return rows[0];
    });

    if (!baseUser) {
      return;
    }

    const snapshot = await buildFormulaUserSnapshot(this.env, {
      userId: baseUser.userId,
      name: baseUser.name,
      emailVerified: baseUser.emailVerified,
      createdAtMs: baseUser.createdAt ? baseUser.createdAt.getTime() : Date.now(),
      handle: baseUser.handle,
    });

    const groups = await step.do('load formula groups', async () => listFormulaGroups(this.env));

    for (const groupRecord of groups) {
      const parsedFormula = validateGroupFormula(groupRecord.formula);
      if (!parsedFormula.success) {
        continue;
      }
      const matches = evaluateParsedGroupFormula(parsedFormula.parsedFormula, snapshot);
      const groupStub = this.env.DURABLE_GROUP.getByName(groupRecord.id);
      await groupStub.upsertFormulaMember(userId, matches);

      if (matches) {
        await db
          .insert(groupMemberIndex)
          .values({
            groupId: groupRecord.id,
            userId,
            source: 'formula',
          })
          .onConflictDoNothing();
      } else {
        await removeMemberInD1(this.env, groupRecord.id, userId);
      }

      const memberCount = await countGroupMembersInD1(this.env, groupRecord.id);
      await updateMemberCount(this.env, groupRecord.id, memberCount);
    }

  }
}
