import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import PostList from '../components/PostList';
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
      <PostList posts={posts} emptyMessage="Your feed is empty right now." showAuthorId />
    </main>
  );
}
