import { DurableObject } from 'cloudflare:workers';

type Comment = {
  content: string;
  likes: number;
  timestamp: number;
  userId: string;
};

type Post = {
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

  static async createPost(env: Env, userId: string, content: string) {
    const id = crypto.randomUUID();
    const post = env.DURABLE_POST.getByName(id);
    await post.createPost(id, userId, content);

    // TODO : Create the durable workflow

    return post;
  }

  getPost() {
    return this.post;
  }

  async createPost(postId: string, userId: string, text: string): Promise<Readonly<Post>> {
    if (this.post) {
      throw new Error('this cannot happen');
    }

    const post = {
      postId,
      userId,
      content: text,
      comments: [],
      likes: 0,
      timestamp: Date.now(),
    };

    this.post = post;
    this.ctx.storage.put(post);
    return post;
  }
}
