import React, { Suspense, useState } from 'react';
import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import type { FriendsOverviewResponse } from '@real-humans/domain/friends';
import { profileThemeSchema, type ProfileTheme } from '@real-humans/domain/theme';
import { authClient } from '../auth-client';
import { addTopFriend, createPost, generateTheme, removeTopFriend, reorderTopFriends } from '../client';
import ConnectionsPanel from '../components/ConnectionsPanel';
import CreatePostForm from '../components/CreatePostForm';
import PostList from '../components/PostList';
import ProfileCard from '../components/ProfileCard';
import TopFriendsSection from '../components/TopFriendsSection';
import { friendsOverviewQueryOptions } from '../queries/friends';
import { myProfileStatsQueryOptions } from '../queries/me';
import { feedPostsQueryOptions, myPostsQueryOptions } from '../queries/posts';
import { myThemeQueryOptions } from '../queries/theme';
import { themeToStyle } from '../utils/theme-to-style';
import type { Post } from '../types/post';

const ThemeCustomizer = React.lazy(() => import('homepage_customizer/ThemeCustomizer'));

export const Route = createFileRoute('/profile')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(myPostsQueryOptions),
      context.queryClient.ensureQueryData(myProfileStatsQueryOptions),
      context.queryClient.ensureQueryData(myThemeQueryOptions),
      context.queryClient.ensureQueryData(friendsOverviewQueryOptions),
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
  const { data: themeData } = useSuspenseQuery(myThemeQueryOptions);
  const { data: friendsOverview } = useSuspenseQuery(friendsOverviewQueryOptions);
  const [previewTheme, setPreviewTheme] = useState<ProfileTheme | null>(null);
  const [connectionsPanelOpen, setConnectionsPanelOpen] = useState(false);
  const [connectionsPanelMode, setConnectionsPanelMode] = useState<'browse' | 'pick-top-friend'>(
    'browse',
  );
  const [connectionsTab, setConnectionsTab] = useState<'mutuals' | 'followers' | 'following'>(
    'mutuals',
  );
  const viewer = session?.user;

  const activeTheme = previewTheme ?? themeData.theme ?? null;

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

  const handleApply = async (theme: unknown) => {
    const parsedTheme = profileThemeSchema.safeParse(theme);
    if (!parsedTheme.success) {
      return;
    }

    try {
      await generateTheme(`Apply this exact theme: ${JSON.stringify(parsedTheme.data)}`);
    } catch {
      // Silently fail — the preview is still shown
    }
    setPreviewTheme(null);
    queryClient.invalidateQueries({ queryKey: myThemeQueryOptions.queryKey });
  };

  const handlePreview = (theme: unknown) => {
    const parsedTheme = profileThemeSchema.safeParse(theme);
    if (!parsedTheme.success) {
      return;
    }

    setPreviewTheme(parsedTheme.data);
  };

  const handleApplyFromCustomizer = (theme: unknown) => {
    void handleApply(theme);
  };

  const handleReset = () => {
    setPreviewTheme(null);
  };

  const topFriendMutations = useMutation({
    mutationFn: async (input: { type: 'add' | 'remove' | 'reorder'; userId?: string; userIds?: string[] }) => {
      if (input.type === 'add' && input.userId) {
        return addTopFriend(input.userId);
      }

      if (input.type === 'remove' && input.userId) {
        return removeTopFriend(input.userId);
      }

      if (input.type === 'reorder' && input.userIds) {
        return reorderTopFriends(input.userIds);
      }

      throw new Error('Invalid top friend mutation request');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: friendsOverviewQueryOptions.queryKey });
    },
  });

  const openConnectionsPanel = (
    mode: 'browse' | 'pick-top-friend',
    tab: 'mutuals' | 'followers' | 'following',
  ) => {
    setConnectionsPanelMode(mode);
    setConnectionsTab(tab);
    setConnectionsPanelOpen(true);
  };

  const moveTopFriend = async (fromIndex: number, toIndex: number) => {
    const topFriends = friendsOverview?.topFriends ?? [];
    if (fromIndex < 0 || toIndex < 0 || fromIndex >= topFriends.length || toIndex >= topFriends.length) {
      return;
    }

    const reordered = [...topFriends];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    await topFriendMutations.mutateAsync({
      type: 'reorder',
      userIds: reordered.map((entry) => entry.userId),
    });
  };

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

  const resolvedOverview =
    friendsOverview ??
    {
      topFriends: [],
      mutuals: [],
      followers: [],
      following: [],
    } satisfies FriendsOverviewResponse;

  const topFriendErrorMessage =
    topFriendMutations.error instanceof Error ? topFriendMutations.error.message : null;

  return (
    <main className="page-main">
      <h1 className="page-title">Profile</h1>
      <p className="profile-message">
        Your top friends are your public inner circle. Fill all four slots and keep them in the exact
        order you want people to see.
      </p>
      <div className="profile-themed" style={themeToStyle(activeTheme)}>
        <ProfileCard
          name={viewer.name}
          id={viewer.id}
          image={viewer.image}
          followerCount={myProfileStats.followerCount}
          followingCount={myProfileStats.followingCount}
        />
        <div className="profile-connections-actions">
          <button
            type="button"
            className="top-friends__button"
            onClick={() => openConnectionsPanel('browse', 'mutuals')}
          >
            View mutuals
          </button>
          <button
            type="button"
            className="top-friends__button"
            onClick={() => openConnectionsPanel('browse', 'followers')}
          >
            View followers
          </button>
          <button
            type="button"
            className="top-friends__button"
            onClick={() => openConnectionsPanel('browse', 'following')}
          >
            View following
          </button>
        </div>
        <TopFriendsSection
          topFriends={resolvedOverview.topFriends}
          onOpenAddPanel={() => openConnectionsPanel('pick-top-friend', 'mutuals')}
          onRemove={async (userId) => {
            await topFriendMutations.mutateAsync({ type: 'remove', userId });
          }}
          onMoveUp={async (index) => moveTopFriend(index, index - 1)}
          onMoveDown={async (index) => moveTopFriend(index, index + 1)}
          busy={topFriendMutations.isPending}
        />
        {topFriendErrorMessage ? <p className="post-form__error">{topFriendErrorMessage}</p> : null}
        <CreatePostForm onSubmit={(content) => createPostMutation.mutateAsync(content)} />
        <PostList posts={posts} title="Posts" emptyMessage="No posts yet." />
      </div>
      <ConnectionsPanel
        open={connectionsPanelOpen}
        initialTab={connectionsTab}
        mode={connectionsPanelMode}
        mutuals={resolvedOverview.mutuals}
        followers={resolvedOverview.followers}
        following={resolvedOverview.following}
        topFriendIds={resolvedOverview.topFriends.map((entry) => entry.userId)}
        topFriendsFull={resolvedOverview.topFriends.length >= 4}
        onClose={() => setConnectionsPanelOpen(false)}
        busy={topFriendMutations.isPending}
        onAddTopFriend={async (userId) => {
          await topFriendMutations.mutateAsync({ type: 'add', userId });
          setConnectionsPanelOpen(false);
        }}
      />
      <Suspense fallback={null}>
        <ThemeCustomizer
          currentTheme={themeData.theme ?? null}
          onPreview={handlePreview}
          onApply={handleApplyFromCustomizer}
          onReset={handleReset}
        />
      </Suspense>
    </main>
  );
}
