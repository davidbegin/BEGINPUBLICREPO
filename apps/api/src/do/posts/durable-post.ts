import { DurableObject } from 'cloudflare:workers';

export type Comment = {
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
      this.post = this.ctx.storage.kv.get('post');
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
      id: `post-${postId}`,
      params: { postId, userId },
    });

    return { post, workflowInstanceId: instance.id };
  }

  /** Restores a post from a snapshot without triggering CreatePostWorkflow. Used by DeletePostWorkflow rollback. */
  async restorePost(post: Post): Promise<void> {
    this.ctx.storage.kv.put('post', post);
    this.post = post;
  }

  /** Deletes the post from storage. Used by workflow rollback. */
  async deletePost(): Promise<void> {
    this.ctx.storage.kv.delete('post');
    this.post = undefined;
  }
}
