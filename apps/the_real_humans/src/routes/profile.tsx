import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { authClient } from '../auth-client';
import CreatePostForm from '../components/CreatePostForm';
import PostList from '../components/PostList';
import ProfileCard from '../components/ProfileCard';
import { myProfileStatsQueryOptions } from '../queries/me';
import { feedPostsQueryOptions, myPostsQueryOptions } from '../queries/posts';

export const Route = createFileRoute('/profile')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(myPostsQueryOptions),
      context.queryClient.ensureQueryData(myProfileStatsQueryOptions),
    ]);
  },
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
  const { data: myProfileStats } = useSuspenseQuery(myProfileStatsQueryOptions);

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
      <ProfileCard
        name={user.name}
        id={user.id}
        image={user.image}
        followerCount={myProfileStats.followerCount}
        followingCount={myProfileStats.followingCount}
      />
      <CreatePostForm
        onCreated={async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: myPostsQueryOptions.queryKey }),
            queryClient.invalidateQueries({ queryKey: feedPostsQueryOptions.queryKey }),
          ]);
        }}
      />
      <PostList posts={posts} title="Posts" emptyMessage="No posts yet." />
    </main>
  );
}
