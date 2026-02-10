import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { authClient } from '../auth-client';
import CreatePostForm from '../components/CreatePostForm';
import { feedPostsQueryOptions, myPostsQueryOptions } from '../queries/posts';

export const Route = createFileRoute('/profile')({
  loader: ({ context }) => context.queryClient.ensureQueryData(myPostsQueryOptions),
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading profile…</p>
    </main>
  ),
  errorComponent: ProfileRouteError,
  component: Profile,
});

function ProfileRouteError(props: { error: Error }) {
  const router = useRouter();
  return (
    <main className="page-main">
      <h1 className="page-title">Profile</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
        Retry
      </button>
    </main>
  );
}

function Profile() {
  const { data: session, isPending } = authClient.useSession();
  const queryClient = useQueryClient();
  const { data: posts } = useSuspenseQuery(myPostsQueryOptions);

  if (isPending) {
    return (
      <main className="page-main">
        <p className="page-text">Loading…</p>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="page-main">
        <h1 className="page-title">Profile</h1>
        <p className="page-text page-text--muted">Sign in to view your profile.</p>
        <Link to="/" className="profile-link">
          ← Back to home
        </Link>
      </main>
    );
  }

  const { user } = session;

  return (
    <main className="page-main">
      <h1 className="page-title">Profile</h1>
      <div className="profile-card">
        <div className="profile-card__avatar">
          {user.image ? (
            <img src={user.image} alt={user.name ?? 'Profile'} className="profile-card__img" />
          ) : (
            <span className="profile-card__initial" aria-hidden="true">
              {(user.name ?? 'U').charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <dl className="profile-details">
          <div className="profile-detail">
            <dt>Name</dt>
            <dd>{user.name ?? '—'}</dd>
          </div>
          <div className="profile-detail">
            <dt>ID</dt>
            <dd className="profile-detail__id">{user.id}</dd>
          </div>
        </dl>
      </div>
      <CreatePostForm
        onCreated={async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: myPostsQueryOptions.queryKey }),
            queryClient.invalidateQueries({ queryKey: feedPostsQueryOptions.queryKey }),
          ]);
        }}
      />
      <section className="profile-posts">
        <h2 className="profile-posts__title">Posts</h2>
        {posts.length === 0 ? (
          <p className="page-text page-text--muted">No posts yet.</p>
        ) : (
          <ul className="profile-posts__list">
            {posts.map((post) => (
              <li key={post.postId} className="profile-posts__item">
                <p className="profile-posts__content">{post.content}</p>
                <p className="profile-posts__meta">
                  {new Date(post.timestamp).toLocaleString()} · {post.likes} likes
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
