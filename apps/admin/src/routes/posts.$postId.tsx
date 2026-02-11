import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchPost, deletePost } from '~/server-fns/posts';

export const Route = createFileRoute('/posts/$postId')({
  component: PostDetailPage,
  errorComponent: ({ error }) => (
    <div className="error-banner">Failed to load post: {error.message}</div>
  ),
});

function PostDetailPage() {
  const { postId } = Route.useParams();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'posts', postId],
    queryFn: () => fetchPost({ data: { postId } }),
  });

  const deleteMutation = useMutation({
    mutationFn: (userId: string) => deletePost({ data: { postId, userId } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'posts', postId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });

  if (isLoading) {
    return <div className="loader">Loading post...</div>;
  }

  if (error) {
    return <div className="error-banner">{error.message}</div>;
  }

  if (!data?.post) {
    return <div className="empty">Post not found or deleted.</div>;
  }

  const { post } = data;

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Post Detail</h2>
        <div className="actions-bar">
          <Link
            to="/users/$userId"
            params={{ userId: post.userId }}
            className="btn btn--ghost btn--sm"
          >
            Back to Author
          </Link>
          <button
            type="button"
            className="btn btn--danger btn--sm"
            onClick={() => {
              if (
                window.confirm(
                  'Delete this post? This action triggers a deletion workflow and cannot be easily undone.',
                )
              ) {
                deleteMutation.mutate(post.userId);
              }
            }}
            disabled={deleteMutation.isPending || deleteMutation.isSuccess}
          >
            {deleteMutation.isPending
              ? 'Deleting...'
              : deleteMutation.isSuccess
                ? 'Deleted'
                : 'Delete Post'}
          </button>
        </div>
      </div>

      {deleteMutation.error ? (
        <div className="error-banner">{deleteMutation.error.message}</div>
      ) : null}
      {deleteMutation.isSuccess ? (
        <div
          style={{
            background: 'var(--success-bg)',
            border: '1px solid rgba(45,164,78,0.2)',
            borderRadius: 'var(--radius)',
            padding: '10px 16px',
            color: 'var(--success)',
            fontSize: '13px',
            marginBottom: '16px',
          }}
        >
          Post deletion workflow started.
        </div>
      ) : null}

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="detail-row">
          <span className="detail-row__label">Post ID</span>
          <span className="detail-row__value">{post.postId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Author ID</span>
          <span className="detail-row__value">{post.userId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Likes</span>
          <span className="detail-row__value">{post.likes}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Created</span>
          <span className="detail-row__value">{new Date(post.timestamp).toLocaleString()}</span>
        </div>
      </div>

      <div className="card__label" style={{ marginBottom: '8px' }}>
        Content
      </div>
      <div className="post-content">{post.content}</div>

      {post.comments.length > 0 ? (
        <>
          <div className="card__label" style={{ marginTop: '24px', marginBottom: '8px' }}>
            Comments ({post.comments.length})
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Content</th>
                  <th>Likes</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {post.comments.map((comment, i) => (
                  <tr key={`${comment.userId}-${comment.timestamp}-${i}`}>
                    <td>{comment.userId}</td>
                    <td style={{ color: 'var(--text-primary)' }}>{comment.content}</td>
                    <td>{comment.likes}</td>
                    <td>{new Date(comment.timestamp).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </>
  );
}
