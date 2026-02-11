import { env, introspectWorkflowInstance } from 'cloudflare:test';

type WaitOpts = {
  status?: 'complete' | 'errored' | 'running';
  dispose?: boolean;
};

export async function waitForWorkflow(
  workflowBinding: Workflow<unknown>,
  instanceId: string,
  opts: WaitOpts = {},
) {
  const { status = 'complete', dispose = true } = opts;
  const instance = await introspectWorkflowInstance(workflowBinding, instanceId);

  try {
    await instance.waitForStatus(status);

    const output = status === 'complete' ? await instance.getOutput() : undefined;
    const error = status === 'errored' ? await instance.getError() : undefined;

    return { instanceId, status, output, error };
  } finally {
    if (dispose) {
      await instance.dispose();
    }
  }
}

export async function waitForFollowWorkflow(instanceId: string, opts: WaitOpts = {}) {
  return waitForWorkflow(env.FOLLOW_USER_WORKFLOW, instanceId, opts);
}

export async function waitForUnfollowWorkflow(instanceId: string, opts: WaitOpts = {}) {
  return waitForWorkflow(env.UNFOLLOW_USER_WORKFLOW, instanceId, opts);
}

export async function waitForGroupRecomputeWorkflow(instanceId: string, opts: WaitOpts = {}) {
  return waitForWorkflow(env.RECOMPUTE_GROUP_MEMBERSHIP_WORKFLOW, instanceId, opts);
}

export async function waitForReconcileUserGroupsWorkflow(instanceId: string, opts: WaitOpts = {}) {
  return waitForWorkflow(env.RECONCILE_USER_GROUPS_WORKFLOW, instanceId, opts);
}
