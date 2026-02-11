export async function triggerUserGroupReconcile(env: Env, userId: string): Promise<string> {
  const instance = await env.RECONCILE_USER_GROUPS_WORKFLOW.create({
    id: `reconcile-user-groups-${userId}-${crypto.randomUUID()}`,
    params: { userId },
  });
  return instance.id;
}

export async function triggerGroupRecompute(env: Env, groupId: string): Promise<string> {
  const instance = await env.RECOMPUTE_GROUP_MEMBERSHIP_WORKFLOW.create({
    id: `recompute-group-membership-${groupId}-${crypto.randomUUID()}`,
    params: { groupId },
  });
  return instance.id;
}
