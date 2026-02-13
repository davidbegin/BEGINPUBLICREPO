import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { MAX_COMMENTS_PER_POST } from '@real-humans/domain/profile';
import { createComment } from '../client';
import type { Post as PostType } from '../types/post';
import { useTTS } from '../hooks/use-tts';

type PostProps = {
  post: PostType;
  showAuthorId?: boolean;
};

const MAX_DISPLAY_LINES = 12;
const PROFILE_HANDLE_PATTERN = /^[a-z0-9_]{1,15}$/u;

type Author = {
  userId: string;
  userName?: string | null;
  userHandle?: string | null;
};

function toTitleCase(value: string): string {
  return value
    .split(' ')
    .filter((segment) => segment.length > 0)
    .map((segment) => {
      const [first = '', ...rest] = segment;
      return `${first.toUpperCase()}${rest.join('').toLowerCase()}`;
    })
    .join(' ');
}

function formatUserIdForDisplay(userId: string): string {
  const normalized = userId.trim();
  if (!normalized) {
    return 'Someone';
  }

  const emailLocalPart = normalized.match(/^([^@\s]+)@/u)?.[1];
  if (emailLocalPart) {
    const cleaned = emailLocalPart.replace(/[._-]+/gu, ' ').trim();
    if (cleaned.length > 0) {
      return toTitleCase(cleaned);
    }
  }

  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(normalized)
  ) {
    return `User ${normalized.slice(0, 8)}`;
  }

  const spaced = normalized
    .replace(/([a-z])([A-Z])/gu, '$1 $2')
    .replace(/[._-]+/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();

  if (spaced.length > 0 && /[a-zA-Z]/u.test(spaced)) {
    return toTitleCase(spaced);
  }

  return `User ${normalized.slice(0, 8)}`;
}

function formatAuthorForDisplay(author: Author): string {
  const userName = author.userName?.trim();
  if (userName) {
    return userName;
  }

  const normalizedHandle = author.userHandle?.trim().replace(/^@+/u, '');
  if (normalizedHandle) {
    return `@${normalizedHandle}`;
  }

  return formatUserIdForDisplay(author.userId);
}

function getNormalizedHandle(userHandle?: string | null): string | null {
  const normalized = userHandle?.trim().replace(/^@+/u, '');
  if (!normalized || !PROFILE_HANDLE_PATTERN.test(normalized)) {
    return null;
  }

  return normalized;
}

function renderAuthor(author: Author) {
  const displayName = formatAuthorForDisplay(author);
  const handle = getNormalizedHandle(author.userHandle);
  if (!handle) {
    return displayName;
  }

  return (
    <Link to="/@{$handle}" params={{ handle }} className="post__author-link">
      {displayName}
    </Link>
  );
}

function normalizePostContentForDisplay(content: string): string {
  const lines = content.split(/\r?\n/u);
  const normalizedLines: string[] = [];
  let previousLineWasEmpty = false;

  for (const line of lines) {
    const isEmptyLine = line.trim().length === 0;

    // Keep at most one visual empty line between content blocks.
    if (isEmptyLine) {
      if (previousLineWasEmpty) {
        continue;
      }

      normalizedLines.push('');
      previousLineWasEmpty = true;
      continue;
    }

    normalizedLines.push(line);
    previousLineWasEmpty = false;
  }

  const hasMoreLines = normalizedLines.length > MAX_DISPLAY_LINES;
  if (!hasMoreLines) {
    return normalizedLines.join('\n');
  }

  const truncatedLines = normalizedLines.slice(0, MAX_DISPLAY_LINES);
  return `${truncatedLines.join('\n')}\n...`;
}

function formatPostTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

const Post = ({ post, showAuthorId = false }: PostProps) => {
  const queryClient = useQueryClient();
  const [isCommentsExpanded, setIsCommentsExpanded] = useState(false);
  const [commentContent, setCommentContent] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const { speak, stop, isSpeaking } = useTTS();
  const [deleteWarning, setDeleteWarning] = useState(false);
  const [sc2Mode, setSc2Mode] = useState(false);
  
  // StarCraft 2 Easter egg - random unit quotes! 🎮
  const sc2Quotes = [
    '⚡ Construct additional pylons!',
    '👽 Spawn more overlords!', 
    '🛸 Carrier has arrived!',
    '⚙️ Battlecruiser operational!',
    '💎 Not enough minerals!',
    '💚 Require more vespene gas!',
    '🦠 For the Swarm!',
    '⚡ My life for Aiur!',
    '☢️ Nuclear launch detected!',
  ];

  const commentMutation = useMutation({
    mutationFn: (content: string) => createComment(post.postId, content),
    onSuccess: async () => {
      setCommentContent('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] }),
        queryClient.invalidateQueries({ queryKey: ['posts', 'me'] }),
        queryClient.invalidateQueries({ queryKey: ['profiles'] }),
      ]);
    },
    onError: (error) => {
      setCommentError(error instanceof Error ? error.message : 'Failed to create comment');
    },
  });

  const handleSubmitComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCommentError(null);

    const content = commentContent.trim();
    if (!content) {
      return;
    }

    await commentMutation.mutateAsync(content);
  };

  const handleTTSClick = () => {
    if (isSpeaking) {
      stop();
    } else {
      // Easter egg: greeting from abdellatifdev!
      speak(post.content, 'Hi there');
    }
  };
  
  const handleLikeHover = () => {
    // SC2 Easter egg from alextabitha27! 🎮
    if (Math.random() > 0.7) {
      setSc2Mode(true);
      const randomQuote = sc2Quotes[Math.floor(Math.random() * sc2Quotes.length)];
      console.log(`%c${randomQuote}`, 'color: #00FFFF; font-size: 12px; font-weight: bold;');
    } else {
      setDeleteWarning(true);
    }
  };
  
  const handleLikeLeave = () => {
    setSc2Mode(false);
    setDeleteWarning(false);
  };

  return (
    <article className="post">
      <p className="post__content">{normalizePostContentForDisplay(post.content)}</p>
      <p className="post__meta">
        {formatPostTimestamp(post.timestamp)}
        {showAuthorId ? (
          <>
            {' · by '}
            {renderAuthor({
              userId: post.userId,
              userName: post.userName,
              userHandle: post.userHandle,
            })}
          </>
        ) : null}
      </p>
      <div className="post-actions" aria-label="Post actions">
        <button
          type="button"
          className="post-action-button"
          aria-label={`${post.likes} likes`}
          onMouseEnter={handleLikeHover}
          onMouseLeave={handleLikeLeave}
          title={
            sc2Mode 
              ? '🎮 alextabitha27 plays StarCraft 2!' 
              : deleteWarning 
              ? '🗑️ justus1338 wants to delete EVERYTHING!' 
              : undefined
          }
        >
          <span className="post-action-button__icon" aria-hidden>
            {sc2Mode ? '⚡' : deleteWarning ? '🗑️' : '♡'}
          </span>
          <span className="post-action-button__count">{post.likes}</span>
        </button>
        <button
          type="button"
          className={`post-action-button ${isCommentsExpanded ? 'post-action-button--active' : ''}`}
          onClick={() => setIsCommentsExpanded((expanded) => !expanded)}
          aria-label={`${post.comments.length} comments`}
          aria-expanded={isCommentsExpanded}
        >
          <span className="post-action-button__icon" aria-hidden>
            💬
          </span>
          <span className="post-action-button__count">{post.comments.length}</span>
        </button>
        <button
          type="button"
          className={`post-action-button ${isSpeaking ? 'post-action-button--active' : ''}`}
          onClick={handleTTSClick}
          aria-label={isSpeaking ? 'Stop reading post' : 'Read post aloud'}
          title="🎤 Text-to-Speech (courtesy of abdellatifdev!)"
        >
          <span className="post-action-button__icon" aria-hidden>
            {isSpeaking ? '🔊' : '🔉'}
          </span>
        </button>
      </div>
      {isCommentsExpanded ? (
        <section className="post-comments">
          <h3 className="post-comments__title">Comments</h3>
          {post.comments.length === 0 ? (
            <p className="post-comments__empty">No comments yet.</p>
          ) : (
            <ul className="post-comments__list">
              {post.comments.map((comment) => (
                <li key={comment.commentId} className="post-comment">
                  <p className="post-comment__content">{comment.content}</p>
                  <p className="post-comment__meta">
                    {new Date(comment.timestamp).toLocaleString()} · by{' '}
                    {renderAuthor({
                      userId: comment.userId,
                      userName: comment.userName,
                      userHandle: comment.userHandle,
                    })}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {post.comments.length >= MAX_COMMENTS_PER_POST ? (
            <p className="post-comments__limit-reached">
              This post has reached the maximum of {MAX_COMMENTS_PER_POST} comments.
            </p>
          ) : (
            <form className="post-comment-form" onSubmit={handleSubmitComment}>
              <label htmlFor={`post-comment-${post.postId}`} className="post-form__label">
                Add a comment
              </label>
              <textarea
                id={`post-comment-${post.postId}`}
                className="post-form__textarea post-comment-form__textarea"
                value={commentContent}
                onChange={(event) => setCommentContent(event.target.value)}
                placeholder="Write a comment..."
                rows={3}
                maxLength={2_000}
                disabled={commentMutation.isPending}
              />
              {commentError ? <p className="post-form__error">{commentError}</p> : null}
              <div className="post-form__actions">
                <button
                  type="submit"
                  className="post-form__submit"
                  disabled={commentMutation.isPending || commentContent.trim().length === 0}
                >
                  {commentMutation.isPending ? 'Commenting…' : 'Comment'}
                </button>
              </div>
            </form>
          )}
        </section>
      ) : null}
    </article>
  );
};

export default Post;
