import type { Post } from '../types/post';

type PostListProps = {
  posts: Post[];
  emptyMessage: string;
  title?: string;
  showAuthorId?: boolean;
};

function formatPostMeta(post: Post, showAuthorId: boolean): string {
  const timestamp = new Date(post.timestamp).toLocaleString();
  if (showAuthorId) {
    return `${timestamp} · ${post.likes} likes · by ${post.userId}`;
  }

  return `${timestamp} · ${post.likes} likes`;
}

const PostList = ({ posts, emptyMessage, title, showAuthorId = false }: PostListProps) => {
  return (
    <section className="profile-posts">
      {title ? <h2 className="profile-posts__title">{title}</h2> : null}
      {posts.length === 0 ? (
        <p className="page-text page-text--muted">{emptyMessage}</p>
      ) : (
        <ul className="profile-posts__list">
          {posts.map((post) => (
            <li key={post.postId} className="profile-posts__item">
              <p className="profile-posts__content">{post.content}</p>
              <p className="profile-posts__meta">{formatPostMeta(post, showAuthorId)}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PostList;
