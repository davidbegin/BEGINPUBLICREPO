import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { feedPostsQueryOptions } from '../queries/posts';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(feedPostsQueryOptions),
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading feed…</p>
    </main>
  ),
  errorComponent: FeedRouteError,
  component: Index,
});

function FeedRouteError(props: { error: Error }) {
  const router = useRouter();
  return (
    <main className="page-main">
      <h1 className="page-title">Your Feed</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
        Retry
      </button>
    </main>
  );
}

function Index() {
  const { data: posts } = useSuspenseQuery(feedPostsQueryOptions);
  if (posts === null) {
    return (
      <main className="page-main">
        <h1 className="page-title">Welcome to The Real Humans</h1>
        <p className="page-text page-text--muted">
          A community of real humans. Sign in with Twitter to get started.
        </p>
      </main>
    );
  }

  return (
    <main className="page-main">
      <h1 className="page-title">Your Feed</h1>
      <section className="profile-posts">
        {posts.length === 0 ? (
          <p className="page-text page-text--muted">Your feed is empty right now.</p>
        ) : (
          <ul className="profile-posts__list">
            {posts.map((post) => (
              <li key={post.postId} className="profile-posts__item">
                <p className="profile-posts__content">{post.content}</p>
                <p className="profile-posts__meta">
                  {new Date(post.timestamp).toLocaleString()} · {post.likes} likes · by{' '}
                  {post.userId}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
