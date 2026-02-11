import type { AdminContext } from '../../types/admin-context';

interface ListUserPostsQuery {
  page: number;
  limit: number;
}

export async function handleListUserPosts(c: AdminContext, query: ListUserPostsQuery) {
  const userId = c.req.param('userId');
  if (!userId) {
    return c.json({ error: 'userId param required' }, 400);
  }

  const { page, limit } = query;

  const durableUser = c.env.DURABLE_USER.getByName(userId);
  const allPostRefs = await durableUser.listPosts();

  // Sort by timestamp descending (DurableUser stores timestamp on refs)
  const sorted = [...allPostRefs].sort(
    (a: { timestamp?: Date }, b: { timestamp?: Date }) =>
      (b.timestamp?.getTime() ?? 0) - (a.timestamp?.getTime() ?? 0),
  );

  const total = sorted.length;
  const offset = (page - 1) * limit;
  const pageRefs = sorted.slice(offset, offset + limit);

  // Resolve each post from DurablePost
  const posts = await Promise.all(
    pageRefs.map(async (ref: { postId: string }) => {
      const stub = c.env.DURABLE_POST.getByName(ref.postId);
      const post = await stub.getPost();
      if (!post) return null;
      return {
        postId: post.postId,
        userId: post.userId,
        content: post.content,
        likes: post.likes,
        commentCount: post.comments.length,
        timestamp: post.timestamp,
      };
    }),
  );

  return c.json({
    posts: posts.filter((p): p is NonNullable<typeof p> => p !== null),
    total,
    page,
    limit,
  });
}
