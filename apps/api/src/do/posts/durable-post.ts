import { DurableObject } from 'cloudflare:workers';
import { MAX_COMMENTS_PER_POST } from '@real-humans/domain/profile';

export type Comment = {
  commentId: string;
  content: string;
  likes: number;
  timestamp: number;
  userId: string;
};

export type Post = {
  postId: string;
  content: string;
  comments: Comment[];
  likes: number;
  timestamp: number;
  userId: string;
};

export type CreatePostResult = {
  post: Readonly<Post>;
  workflowInstanceId: string;
};

export class DurablePost extends DurableObject<Env> {
  private post: Post | undefined;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);

    ctx.blockConcurrencyWhile(async () => {
      const storedPost = this.ctx.storage.kv.get<Post>('post');
      if (!storedPost) {
        this.post = undefined;
        return;
      }

      this.post = this.ensureCommentIds(storedPost);
      this.ctx.storage.kv.put('post', this.post);
    });
  }

  static async createPost(
    env: Env,
    userId: string,
    content: string,
  ): Promise<Readonly<CreatePostResult>> {
    const postId = crypto.randomUUID();
    const stub = env.DURABLE_POST.getByName(postId);
    const result = await stub.createPost(postId, userId, content);
    return result;
  }

  async getPost(): Promise<Readonly<Post> | undefined> {
    return this.post;
  }

  async addComment(userId: string, content: string): Promise<Readonly<Comment>> {
    if (!this.post) {
      throw new Error('Post not found');
    }

    if (this.post.comments.length >= MAX_COMMENTS_PER_POST) {
      throw new Error(
        `Comment limit reached: posts cannot have more than ${String(MAX_COMMENTS_PER_POST)} comments`,
      );
    }

    const comment: Comment = {
      commentId: crypto.randomUUID(),
      userId,
      content,
      likes: 0,
      timestamp: Date.now(),
    };

    const nextPost: Post = {
      ...this.post,
      comments: [...this.post.comments, comment],
    };
    this.post = nextPost;
    this.ctx.storage.kv.put('post', nextPost);

    return comment;
  }

  /**
   * Creates the post in this DO's storage, then kicks off the
   * CreatePostWorkflow to fan the post out to all users' feeds.
   */
  async createPost(postId: string, userId: string, text: string): Promise<CreatePostResult> {
    if (this.post) {
      throw new Error('post already exists on this durable object');
    }

    const post: Post = {
      postId,
      userId,
      content: text,
      comments: [],
      likes: 0,
      timestamp: Date.now(),
    };

    this.post = post;
    this.ctx.storage.kv.put('post', post);

    const instance = await this.env.CREATE_POST_WORKFLOW.create({
      params: { postId, userId },
    });

    return { post, workflowInstanceId: instance.id };
  }

  /** Restores a post from a snapshot without triggering CreatePostWorkflow. Used by DeletePostWorkflow rollback. */
  async restorePost(post: Post): Promise<void> {
    const normalizedPost = this.ensureCommentIds(post);
    this.ctx.storage.kv.put('post', normalizedPost);
    this.post = normalizedPost;
  }

  /** Deletes the post from storage. Used by workflow rollback. */
  async deletePost(): Promise<void> {
    this.ctx.storage.kv.delete('post');
    this.post = undefined;
  }

  private ensureCommentIds(post: Post): Post {
    const comments = post.comments.map((comment) => ({
      ...comment,
      commentId: comment.commentId ?? crypto.randomUUID(),
    }));
    return {
      ...post,
      comments,
    };
  }
}
