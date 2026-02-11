import type { Post as PostType } from '../types/post';

type PostProps = {
  post: PostType;
  showAuthorId?: boolean;
};

const MAX_DISPLAY_LINES = 12;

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

function formatPostMeta(post: PostType, showAuthorId: boolean): string {
  const timestamp = new Date(post.timestamp).toLocaleString();
  if (showAuthorId) {
    return `${timestamp} · ${post.likes} likes · by ${post.userId}`;
  }

  return `${timestamp} · ${post.likes} likes`;
}

const Post = ({ post, showAuthorId = false }: PostProps) => {
  return (
    <article className="post">
      <p className="post__content">{normalizePostContentForDisplay(post.content)}</p>
      <p className="post__meta">{formatPostMeta(post, showAuthorId)}</p>
    </article>
  );
};

export default Post;
