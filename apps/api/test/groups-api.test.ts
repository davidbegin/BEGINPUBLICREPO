import { beforeAll, describe, expect, it } from 'vitest';
import { env, SELF } from 'cloudflare:test';
import migration0000 from '../drizzle/0000_mean_kid_colt.sql?raw';
import migration0004 from '../drizzle/0004_create_groups.sql?raw';
import { applySqlMigrations } from './helpers/applySqlMigrations';

describe('groups API', () => {
  const missingGroupId = 'group-does-not-exist';

  beforeAll(async () => {
    await applySqlMigrations(env.DB, [migration0000, migration0004]);
  });

  it('should return an empty groups list', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups');

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ groups: [], nextCursor: null });
  });

  it('should return not found for a missing group', async () => {
    const response = await SELF.fetch(`https://fake-host/api/groups/${missingGroupId}`);

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'Group not found' });
  });

  it('should return not found for members of a missing group', async () => {
    const response = await SELF.fetch(
      `https://fake-host/api/groups/${missingGroupId}/members`,
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ error: 'Group not found' });
  });

  it('should disable open group creation', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups/open', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Open Group', description: 'A basic open group' }),
    });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: 'User-created groups are temporarily disabled',
    });
  });

  it('should disable exclusive group creation', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups/exclusive', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Exclusive Group',
        description: 'A basic exclusive group',
      }),
    });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      error: 'User-created groups are temporarily disabled',
    });
  });

  it('should reject unauthenticated invitation listing', async () => {
    const response = await SELF.fetch('https://fake-host/api/groups/invitations/me');

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
  });
});
