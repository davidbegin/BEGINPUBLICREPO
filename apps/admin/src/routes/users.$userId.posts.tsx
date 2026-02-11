import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { fetchUserPosts } from '~/server-fns/posts';

const searchSchema = z.object({
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

export const Route = createFileRoute('/users/$userId/posts')({
  validateSearch: searchSchema,
  component: UserPostsPage,
  errorComponent: ({ error }) => (
    <div className="error-banner">Failed to load posts: {error.message}</div>
  ),
});

function UserPostsPage() {
  const { userId } = Route.useParams();
  const { page, limit } = Route.useSearch();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'users', userId, 'posts', { page, limit }],
    queryFn: () => fetchUserPosts({ data: { userId, page, limit } }),
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Posts by User</h2>
        <div className="actions-bar">
          <Link to="/users/$userId" params={{ userId }} className="btn btn--ghost btn--sm">
            Back to User
          </Link>
        </div>
      </div>

      {error ? <div className="error-banner">{error.message}</div> : null}

      {isLoading ? (
        <div className="loader">Loading posts...</div>
      ) : data ? (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Content</th>
                  <th>Likes</th>
                  <th>Comments</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.posts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty">
                      No posts found.
                    </td>
                  </tr>
                ) : (
                  data.posts.map((post) => (
                    <tr key={post.postId}>
                      <td
                        style={{
                          maxWidth: '400px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {post.content}
                      </td>
                      <td>{post.likes}</td>
                      <td>{post.commentCount}</td>
                      <td>{new Date(post.timestamp).toLocaleDateString()}</td>
                      <td>
                        <Link
                          to="/posts/$postId"
                          params={{ postId: post.postId }}
                          className="admin-table__link"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="pagination">
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={page <= 1}
                onClick={() =>
                  navigate({
                    to: '/users/$userId/posts',
                    params: { userId },
                    search: { page: page - 1, limit },
                  })
                }
              >
                Prev
              </button>
              <span className="pagination__info">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={page >= totalPages}
                onClick={() =>
                  navigate({
                    to: '/users/$userId/posts',
                    params: { userId },
                    search: { page: page + 1, limit },
                  })
                }
              >
                Next
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
}
