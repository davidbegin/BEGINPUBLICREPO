import type { AdminContext } from '../../types/admin-context';

interface DeletePostBody {
  userId: string;
}

export async function handleDeletePost(c: AdminContext, body: DeletePostBody) {
  const postId = c.req.param('postId');
  if (!postId) {
    return c.json({ error: 'postId param required' }, 400);
  }

  const { userId } = body;

  const instance = await c.env.DELETE_POST_WORKFLOW.create({
    id: `admin-delete-${postId}-${Date.now()}`,
    params: { postId, userId },
  });

  return c.json({ ok: true, workflowInstanceId: instance.id });
}
