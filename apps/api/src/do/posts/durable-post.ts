import { DurableObject } from 'cloudflare:workers';

type Comment = {
  content: string;
  likes: number;
  timestamp: number;
  userId: string;
};

type Post = {
  postId: string;
  content: string;
  comments: Comment[];
  likes: number;
  timestamp: number;
  userId: string;
};

export class DurablePost extends DurableObject {
  post: Post | undefined;
  constructor(ctx: DurableObjectState, env: Cloudflare.Env) {
    super(ctx, env);

    ctx.blockConcurrencyWhile(async () => {
      this.post = await ctx.storage.get('post');
    });
  }

  static async createPost(
    env: Env,
    userId: string,
    content: string
  ): Promise<Readonly<Post>> {
    const postId = crypto.randomUUID();
    const stub = env.DURABLE_POST.getByName(postId);

    // TODO : Create the durable workflow
    return stub.createPost(postId, userId, content);
  }

  async getPost(): Promise<Readonly<Post> | undefined> {
    return this.post;
  }

  async createPost(postId: string, userId: string, text: string): Promise<Readonly<Post>> {
    if (this.post) {
      throw new Error('this cannot happen');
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
    this.ctx.storage.put('post', post);
    return post;
  }
}
