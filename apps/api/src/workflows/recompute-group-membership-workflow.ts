import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import { NonRetryableError } from 'cloudflare:workflows';
import { evaluateParsedGroupFormula } from '../groups/formula-engine';
import { buildFormulaUserSnapshot } from '../groups/user-snapshot';
import {
  countGroupMembersInD1,
  getGroupById,
  readFormulaGroupCandidates,
  syncFormulaMembersInD1,
  updateMemberCount,
} from '../groups/group-db';
import { validateGroupFormula } from '../groups/validate-formula';

export type RecomputeGroupMembershipParams = {
  groupId: string;
};

export class RecomputeGroupMembershipWorkflow extends WorkflowEntrypoint<
  Env,
  RecomputeGroupMembershipParams
> {
  async run(event: WorkflowEvent<RecomputeGroupMembershipParams>, step: WorkflowStep) {
    const { groupId } = event.payload;
    const groupRecord = await step.do('load group metadata', async () => getGroupById(this.env, groupId));
    if (!groupRecord) {
      throw new NonRetryableError(`group not found: ${groupId}`);
    }
    if (groupRecord.type !== 'formula') {
      throw new NonRetryableError(`group is not formula type: ${groupId}`);
    }

    const parsedFormula = validateGroupFormula(groupRecord.formula);
    if (!parsedFormula.success) {
      throw new NonRetryableError(`invalid group formula: ${parsedFormula.error}`);
    }

    const candidates = await step.do('load candidate users', async () =>
      readFormulaGroupCandidates(this.env),
    );

    const matches: string[] = [];
    for (const candidate of candidates) {
      const snapshot = await buildFormulaUserSnapshot(this.env, candidate);
      if (evaluateParsedGroupFormula(parsedFormula.parsedFormula, snapshot)) {
        matches.push(candidate.userId);
      }
    }

    await step.do('replace formula members in durable group', async () => {
      const groupStub = this.env.DURABLE_GROUP.getByName(groupId);
      await groupStub.replaceFormulaMembers(matches);
      return matches.length;
    });

    await step.do('sync formula members in d1', async () => {
      await syncFormulaMembersInD1(this.env, groupId, matches);
      return matches.length;
    });

    await step.do('update group member count', async () => {
      const memberCount = await countGroupMembersInD1(this.env, groupId);
      await updateMemberCount(this.env, groupId, memberCount);
      return memberCount;
    });
  }
}
