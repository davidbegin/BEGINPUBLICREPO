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

      // Easter egg from justus1338
      if (trimmedContent.toLowerCase().includes('delete everything')) {
        console.log(
          '%c🗑️ DELETE EVERYTHING DETECTED! 🗑️',
          'color: red; font-size: 16px; font-weight: bold;',
        );
        console.log(
          '%cjustus1338 approves this message! 😈',
          'color: orange; font-size: 14px;',
        );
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
