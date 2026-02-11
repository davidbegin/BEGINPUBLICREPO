import {
  groupDetailResponseSchema,
  groupIdParamSchema,
  updateFormulaGroupBodySchema,
} from '@real-humans/domain/groups';
import type { AdminContext } from '../../types/admin-context';
import {
  getGroupById,
  setGroupFormula,
  updateGroupDetails,
} from '../../groups/group-db';
import { mapGroupRecordToContract } from '../../groups/map-group';
import { triggerGroupRecompute } from '../../groups/reconcile-trigger';
import { validateGroupFormula } from '../../groups/validate-formula';

export async function handleUpdateFormulaGroup(c: AdminContext) {
  const parsedParam = groupIdParamSchema.safeParse(c.req.param());
  if (!parsedParam.success) {
    return c.json({ error: 'Invalid group id', details: parsedParam.error.flatten() }, 400);
  }
  const parsedBody = updateFormulaGroupBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const groupRecord = await getGroupById(c.env, parsedParam.data.groupId);
  if (!groupRecord) {
    return c.json({ error: 'Group not found' }, 404);
  }
  if (groupRecord.type !== 'formula') {
    return c.json({ error: 'Only formula groups can be updated here' }, 400);
  }

  const groupStub = c.env.DURABLE_GROUP.getByName(groupRecord.id);
  if (parsedBody.data.name !== undefined || parsedBody.data.description !== undefined) {
    await groupStub.setGroupDetails({
      name: parsedBody.data.name,
      description: parsedBody.data.description,
    });
    await updateGroupDetails(c.env, groupRecord.id, {
      name: parsedBody.data.name,
      description: parsedBody.data.description,
    });
  }

  if (parsedBody.data.formula) {
    const formulaValidation = validateGroupFormula(parsedBody.data.formula);
    if (!formulaValidation.success) {
      return c.json({ error: formulaValidation.error }, 400);
    }
    const updatedMeta = await groupStub.updateFormula(formulaValidation.formulaSource);
    await setGroupFormula(
      c.env,
      groupRecord.id,
      formulaValidation.formulaSource,
      updatedMeta.formulaVersion,
    );
    await triggerGroupRecompute(c.env, groupRecord.id);
  }

  const updatedRecord = await getGroupById(c.env, groupRecord.id);
  if (!updatedRecord) {
    return c.json({ error: 'Group not found after update' }, 404);
  }
  const payload = {
    group: mapGroupRecordToContract(updatedRecord),
  };
  const parsedPayload = groupDetailResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data);
}
