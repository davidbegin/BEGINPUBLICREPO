import {
  createFormulaGroupBodySchema,
  createGroupResponseSchema,
} from '@real-humans/domain/groups';
import type { AdminContext } from '../../types/admin-context';
import { upsertGroupMetadata, getGroupById } from '../../groups/group-db';
import { mapGroupRecordToContract } from '../../groups/map-group';
import { triggerGroupRecompute } from '../../groups/reconcile-trigger';
import { validateGroupFormula } from '../../groups/validate-formula';

export async function handleCreateFormulaGroup(c: AdminContext) {
  const parsedBody = createFormulaGroupBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const formulaValidation = validateGroupFormula(parsedBody.data.formula);
  if (!formulaValidation.success) {
    return c.json({ error: formulaValidation.error }, 400);
  }

  const groupId = crypto.randomUUID();
  const groupStub = c.env.DURABLE_GROUP.getByName(groupId);
  await groupStub.createGroup({
    groupId,
    type: 'formula',
    name: parsedBody.data.name,
    description: parsedBody.data.description ?? null,
    formula: formulaValidation.formulaSource,
    formulaVersion: 1,
  });

  await upsertGroupMetadata(c.env, {
    id: groupId,
    type: 'formula',
    name: parsedBody.data.name,
    description: parsedBody.data.description ?? null,
    ownerUserId: null,
    formula: formulaValidation.formulaSource,
    formulaVersion: 1,
  });

  await triggerGroupRecompute(c.env, groupId);

  const groupRecord = await getGroupById(c.env, groupId);
  if (!groupRecord) {
    return c.json({ error: 'Failed to create group' }, 500);
  }
  const payload = {
    group: mapGroupRecordToContract(groupRecord),
  };
  const parsedPayload = createGroupResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid response shape' }, 500);
  }
  return c.json(parsedPayload.data, 201);
}
