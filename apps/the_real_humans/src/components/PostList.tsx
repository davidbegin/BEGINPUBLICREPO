import type { Post as PostType } from '../types/post';
import Post from './Post';

type PostListProps = {
  posts: PostType[];
  emptyMessage: string;
  title?: string;
  showAuthorId?: boolean;
};

const PostList = ({ posts, emptyMessage, title, showAuthorId = false }: PostListProps) => {
  return (
    <section className="profile-posts">
      {title ? <h2 className="profile-posts__title">{title}</h2> : null}
      {posts.length === 0 ? (
        <p className="page-text page-text--muted">{emptyMessage}</p>
      ) : (
        <ul className="profile-posts__list">
          {posts.map((post) => (
            <li key={post.postId}>
              <Post post={post} showAuthorId={showAuthorId} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PostList;
