export type Post = {
  postId: string;
  content: string;
  comments: Array<{
    content: string;
    likes: number;
    timestamp: number;
    userId: string;
  }>;
  likes: number;
  timestamp: number;
  userId: string;
};
