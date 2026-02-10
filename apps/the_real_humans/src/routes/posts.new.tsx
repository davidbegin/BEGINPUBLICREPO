import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { authClient } from '../auth-client';
import { client } from '../client';

export const Route = createFileRoute('/posts/new')({
  component: NewPost,
});

function NewPost() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        <h1 className="page-title">Create Post</h1>
        <p className="page-text page-text--muted">
          Sign in to create a post.
        </p>
        <Link to="/" className="profile-link">
          ← Back to home
        </Link>
      </main>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await client.api.posts.$post({ json: { content } });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError((body as { error?: string }).error ?? 'Failed to create post');
        return;
      }

      await res.json();
      navigate({ to: '/', replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-main">
      <h1 className="page-title">Create Post</h1>
      <form onSubmit={handleSubmit} className="post-form">
        <label htmlFor="post-content" className="post-form__label">
          What's on your mind?
        </label>
        <textarea
          id="post-content"
          className="post-form__textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your post..."
          rows={4}
          maxLength={10_000}
          required
          disabled={isSubmitting}
        />
        {error && <p className="post-form__error">{error}</p>}
        <div className="post-form__actions">
          <button
            type="submit"
            className="post-form__submit"
            disabled={isSubmitting || !content.trim()}
          >
            {isSubmitting ? 'Posting…' : 'Post'}
          </button>
          <Link to="/" className="profile-link">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
