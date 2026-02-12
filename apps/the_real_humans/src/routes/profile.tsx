import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { authClient } from '../auth-client';
import { createPost } from '../client';
import CreatePostForm from '../components/CreatePostForm';
import PostList from '../components/PostList';
import ProfileCard from '../components/ProfileCard';
import { myProfileStatsQueryOptions } from '../queries/me';
import { feedPostsQueryOptions, myPostsQueryOptions } from '../queries/posts';
import type { Post } from '../types/post';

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
  const viewer = session?.user;

  const createPostMutation = useMutation({
    mutationKey: ['posts', 'create'],
    mutationFn: createPost,
    onMutate: async (content) => {
      if (!viewer) {
        throw new Error('Sign in to create posts');
      }

      await Promise.all([
        queryClient.cancelQueries({ queryKey: myPostsQueryOptions.queryKey }),
        queryClient.cancelQueries({ queryKey: feedPostsQueryOptions.queryKey }),
      ]);

      const previousMyPosts = queryClient.getQueryData<Post[]>(myPostsQueryOptions.queryKey);
      const previousFeedPosts = queryClient.getQueryData<Post[] | null>(
        feedPostsQueryOptions.queryKey,
      );

      const optimisticPost: Post = {
        postId: `optimistic-${crypto.randomUUID()}`,
        content,
        comments: [],
        likes: 0,
        timestamp: Date.now(),
        userId: viewer.id,
        userName: viewer.name ?? null,
        userHandle: null,
      };

      queryClient.setQueryData<Post[]>(myPostsQueryOptions.queryKey, (currentPosts) => [
        optimisticPost,
        ...(currentPosts ?? []),
      ]);
      queryClient.setQueryData<Post[] | null>(feedPostsQueryOptions.queryKey, (currentPosts) => {
        if (currentPosts === null) {
          return currentPosts;
        }

        return [optimisticPost, ...(currentPosts ?? [])];
      });

      return {
        previousMyPosts,
        previousFeedPosts,
      };
    },
    onError: (_error, _content, context) => {
      if (!context) {
        return;
      }

      if (context.previousMyPosts === undefined) {
        queryClient.removeQueries({ queryKey: myPostsQueryOptions.queryKey, exact: true });
      } else {
        queryClient.setQueryData<Post[]>(myPostsQueryOptions.queryKey, context.previousMyPosts);
      }

      if (context.previousFeedPosts === undefined) {
        queryClient.removeQueries({ queryKey: feedPostsQueryOptions.queryKey, exact: true });
      } else {
        queryClient.setQueryData<Post[] | null>(
          feedPostsQueryOptions.queryKey,
          context.previousFeedPosts,
        );
      }
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: myPostsQueryOptions.queryKey }),
        queryClient.invalidateQueries({ queryKey: feedPostsQueryOptions.queryKey }),
      ]);
    },
  });

  if (isPending) {
    return (
      <main className="page-main">
        <p className="page-text">Loading…</p>
      </main>
    );
  }

  if (!viewer) {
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

  return (
    <main className="page-main">
      <h1 className="page-title">Profile</h1>
      <ProfileCard
        name={viewer.name}
        id={viewer.id}
        image={viewer.image}
        followerCount={myProfileStats.followerCount}
        followingCount={myProfileStats.followingCount}
      />
      <CreatePostForm onSubmit={(content) => createPostMutation.mutateAsync(content)} />
      <PostList posts={posts} title="Posts" emptyMessage="No posts yet." />
    </main>
  );
}
