import { describe, expect, it } from 'vitest';
import { SELF } from 'cloudflare:test';

describe('comments API', () => {
  it('should reject unauthenticated comment creation', async () => {
    const response = await SELF.fetch('https://fake-host/api/posts/post-123/comments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ content: 'hello there' }),
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
  });
});
