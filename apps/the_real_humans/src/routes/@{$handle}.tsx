import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import type { MyProfileStatsResponse, PublicProfileResponse } from '@real-humans/domain/profile';
import { ApiError, UserNotFoundError, followUser, unfollowUser } from '../client';
import { authClient } from '../auth-client';
import PostList from '../components/PostList';
import ProfileCard from '../components/ProfileCard';
import { myProfileStatsQueryOptions } from '../queries/me';
import { publicProfileQueryOptions } from '../queries/profiles';

function isValidProfileHandle(handle: string) {
  return /^[a-z0-9_]{1,15}$/u.test(handle);
}

export const Route = createFileRoute('/@{$handle}')({
  loader: ({ context, params }) => {
    if (!isValidProfileHandle(params.handle)) {
      throw new UserNotFoundError(params.handle, 'Profile not found');
    }

    return context.queryClient.ensureQueryData(publicProfileQueryOptions(params.handle));
  },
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
  const queryClient = useQueryClient();
  const profileQueryOptions = publicProfileQueryOptions(handle);
  const { data } = useSuspenseQuery(profileQueryOptions);
  const { data: session } = authClient.useSession();
  const isOwnProfile = session?.user?.id === data.profile.id;

  const toggleFollowMutation = useMutation({
    mutationFn: async (action: 'follow' | 'unfollow') => {
      if (action === 'follow') {
        const result = await followUser(data.profile.id);
        return { action, changed: result.followed };
      }

      const result = await unfollowUser(data.profile.id);
      return { action, changed: result.unfollowed };
    },
    onSuccess: ({ action, changed }) => {
      queryClient.setQueryData<PublicProfileResponse>(profileQueryOptions.queryKey, (previous) => {
        if (!previous) {
          return previous;
        }

        const isFollowAction = action === 'follow';
        const followerCount = changed
          ? isFollowAction
            ? previous.profile.followerCount + 1
            : Math.max(0, previous.profile.followerCount - 1)
          : previous.profile.followerCount;

        return {
          ...previous,
          profile: {
            ...previous.profile,
            viewerIsFollowing: isFollowAction,
            followerCount,
          },
        };
      });

      queryClient.setQueryData<MyProfileStatsResponse>(
        myProfileStatsQueryOptions.queryKey,
        (previous) => {
          if (!previous) {
            return previous;
          }

          const isFollowAction = action === 'follow';
          const followingCount = changed
            ? isFollowAction
              ? previous.followingCount + 1
              : Math.max(0, previous.followingCount - 1)
            : previous.followingCount;

          return {
            ...previous,
            followingCount,
          };
        },
      );
    },
  });

  const followErrorMessage =
    toggleFollowMutation.error instanceof ApiError ? toggleFollowMutation.error.message : null;

  const followButtonLabel = data.profile.viewerIsFollowing ? 'Unfollow' : 'Follow';
  const pendingButtonLabel = data.profile.viewerIsFollowing ? 'Unfollowing…' : 'Following…';
  const nextAction: 'follow' | 'unfollow' = data.profile.viewerIsFollowing ? 'unfollow' : 'follow';

  return (
    <main className="page-main">
      <h1 className="page-title">@{data.profile.handle}</h1>
      <ProfileCard
        name={data.profile.name}
        id={data.profile.id}
        image={data.profile.image}
        handle={data.profile.handle}
        followerCount={data.profile.followerCount}
        followingCount={data.profile.followingCount}
        action={
          session?.user && !isOwnProfile ? (
            <>
              <button
                type="button"
                className="post-form__submit profile-card__follow-button"
                onClick={() => toggleFollowMutation.mutate(nextAction)}
                disabled={toggleFollowMutation.isPending}
              >
                {toggleFollowMutation.isPending ? pendingButtonLabel : followButtonLabel}
              </button>
              {followErrorMessage ? <p className="post-form__error">{followErrorMessage}</p> : null}
            </>
          ) : null
        }
      />
      <PostList posts={data.posts} title="Posts" emptyMessage="No posts yet." />
    </main>
  );
}
