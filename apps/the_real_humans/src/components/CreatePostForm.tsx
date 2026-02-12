import { useState } from 'react';

type CreatePostFormProps = {
  onSubmit: (content: string) => Promise<void>;
};

const CreatePostForm = ({ onSubmit }: CreatePostFormProps) => {
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const trimmedContent = content.trim();
      if (!trimmedContent) {
        return;
      }

      await onSubmit(trimmedContent);
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="profile-posts">
      <h2 className="profile-posts__title">Create Post</h2>
      <form onSubmit={handleSubmit} className="post-form">
        <label htmlFor="post-content" className="post-form__label">
          What&apos;s on your mind?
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
        </div>
      </form>
    </section>
  );
};

export default CreatePostForm;
