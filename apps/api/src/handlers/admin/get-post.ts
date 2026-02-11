import type { Comment } from '../../do/posts/durable-post';
import type { AdminContext } from '../../types/admin-context';

export async function handleGetPost(c: AdminContext) {
  const postId = c.req.param('postId');
  if (!postId) {
    return c.json({ error: 'postId param required' }, 400);
  }

  const stub = c.env.DURABLE_POST.getByName(postId);
  const post = await stub.getPost();

  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  return c.json({
    post: {
      postId: post.postId,
      userId: post.userId,
      content: post.content,
      likes: post.likes,
      comments: post.comments.map((comment: Comment) => ({
        commentId: comment.commentId,
        content: comment.content,
        likes: comment.likes,
        timestamp: comment.timestamp,
        userId: comment.userId,
      })),
      timestamp: post.timestamp,
    },
  });
}
