import { describe, expect, it } from 'vitest';
import { SELF } from 'cloudflare:test';
/*

describe('groups API', () => {
  it('lists groups for anonymous users', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups');
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      groups: [],
      nextCursor: null,
    });
  });

  it('rejects unauthenticated open group creation', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Open Friends',
        description: 'A test group',
      }),
    });
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
  });

  it('rejects unauthenticated invitation inbox reads', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups/invitations/me');
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
  });
});
*/
