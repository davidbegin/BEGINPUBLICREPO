import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { UserNotFoundError } from '../client';
import { authClient } from '../auth-client';
import PostList from '../components/PostList';
import ProfileCard from '../components/ProfileCard';
import { publicProfileQueryOptions } from '../queries/profiles';

export const Route = createFileRoute('/user/$handle')({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(publicProfileQueryOptions(params.handle)),
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading profile…</p>
    </main>
  ),
  errorComponent: PublicProfileRouteError,
  component: PublicProfile,
});

function PublicProfileRouteError(props: { error: Error }) {
  const router = useRouter();
  const isNotFound = props.error instanceof UserNotFoundError;

  return (
    <main className="page-main">
      <h1 className="page-title">Profile</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      {!isNotFound ? (
        <div className="post-form__actions">
          <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
            Retry
          </button>
        </div>
      ) : null}
      <Link to="/" className="profile-link">
        ← Back to home
      </Link>
    </main>
  );
}

function PublicProfile() {
  const { handle } = Route.useParams();
  const { data } = useSuspenseQuery(publicProfileQueryOptions(handle));
  const { data: session } = authClient.useSession();
  const isOwnProfile = session?.user?.id === data.profile.id;

  return (
    <main className="page-main">
      <h1 className="page-title">@{data.profile.handle}</h1>
      <ProfileCard
        name={data.profile.name}
        id={data.profile.id}
        image={data.profile.image}
        handle={data.profile.handle}
      />
      {session?.user && !isOwnProfile ? (
        <div className="post-form__actions">
          <button type="button" className="post-form__submit">
            Follow
          </button>
        </div>
      ) : null}
      <PostList posts={data.posts} title="Posts" emptyMessage="No posts yet." />
    </main>
  );
}
