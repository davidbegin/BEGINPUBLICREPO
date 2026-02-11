import type { Context } from 'hono';
import {
  createExclusiveGroupBodySchema,
  createGroupResponseSchema,
} from '@real-humans/domain/groups';
import { createAuth } from '../../auth';
import {
  addManualMemberInD1,
  getGroupById,
  updateMemberCount,
  upsertGroupMetadata,
} from '../../groups/group-db';
import { mapGroupRecordToContract } from '../../groups/map-group';

export async function handleCreateExclusiveGroup(c: Context<{ Bindings: Env }>) {
  const auth = createAuth(c.env);
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });
  if (!session?.user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const parsedBody = createExclusiveGroupBodySchema.safeParse(await c.req.json());
  if (!parsedBody.success) {
    return c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400);
  }

  const groupId = crypto.randomUUID();
  const groupStub = c.env.DURABLE_GROUP.getByName(groupId);
  await groupStub.createGroup({
    groupId,
    type: 'exclusive',
    name: parsedBody.data.name,
    description: parsedBody.data.description ?? null,
    ownerUserId: session.user.id,
  });
  await groupStub.addMember(session.user.id, 'manual');

  await upsertGroupMetadata(c.env, {
    id: groupId,
    type: 'exclusive',
    name: parsedBody.data.name,
    description: parsedBody.data.description ?? null,
    ownerUserId: session.user.id,
    formula: null,
    formulaVersion: 1,
  });
  await addManualMemberInD1(c.env, groupId, session.user.id);
  await updateMemberCount(c.env, groupId, 1);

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
