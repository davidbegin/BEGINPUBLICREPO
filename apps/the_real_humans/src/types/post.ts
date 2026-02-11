export type Post = {
  postId: string;
  content: string;
  comments: Array<{
    commentId: string;
    content: string;
    likes: number;
    timestamp: number;
    userId: string;
    userName?: string | null;
    userHandle?: string | null;
  }>;
  likes: number;
  timestamp: number;
  userId: string;
  userName?: string | null;
  userHandle?: string | null;
};
