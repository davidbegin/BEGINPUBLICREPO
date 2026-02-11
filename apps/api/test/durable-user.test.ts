import { env } from 'cloudflare:test';
import { describe, it, expect } from 'vitest';

describe('DurableUser', () => {
  it('should create a user and validate it exists', async () => {
    const userId = 'test-user-001';
    const stub = env.DURABLE_USER.getByName(userId);

    await stub.createUser({
      id: userId,
      name: 'Alice',
      email: 'alice@example.com',
      emailVerified: true,
      image: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const stored = await stub.getStoredUser();

    expect(stored).toBeDefined();
    expect(stored!.id).toBe(userId);
    expect(stored!.name).toBe('Alice');
    expect(stored!.email).toBe('alice@example.com');
    expect(stored!.emailVerified).toBe(true);
  });
});
