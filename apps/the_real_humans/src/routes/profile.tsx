import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { authClient } from '../auth-client';
import { client } from '../client';
import CreatePostForm from '../components/CreatePostForm';

export const Route = createFileRoute('/profile')({
  component: Profile,
});

function Profile() {
  const { data: session, isPending } = authClient.useSession();
  const [posts, setPosts] = useState<
    Array<{
      postId: string;
      content: string;
      timestamp: number;
      likes: number;
      comments: Array<{
        content: string;
        likes: number;
        timestamp: number;
        userId: string;
      }>;
    }>
  >([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsError, setPostsError] = useState<string | null>(null);
  const [postsRefreshCount, setPostsRefreshCount] = useState(0);

  useEffect(() => {
    if (!session?.user) return;

    let cancelled = false;
    setPostsLoading(true);
    setPostsError(null);

    client.api.posts.me
      .$get()
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Failed to load posts');
        }

        const body = (await res.json()) as {
          posts: Array<{
            postId: string;
            content: string;
            timestamp: number;
            likes: number;
            comments: Array<{
              content: string;
              likes: number;
              timestamp: number;
              userId: string;
            }>;
          }>;
        };

        if (!cancelled) {
          setPosts(body.posts);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPostsError(err instanceof Error ? err.message : 'Failed to load posts');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPostsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [session?.user, postsRefreshCount]);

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
      <CreatePostForm onCreated={() => setPostsRefreshCount((count) => count + 1)} />
      <section className="profile-posts">
        <h2 className="profile-posts__title">Posts</h2>
        {postsLoading ? (
          <p className="page-text">Loading posts…</p>
        ) : postsError ? (
          <p className="page-text page-text--muted">{postsError}</p>
        ) : posts.length === 0 ? (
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
