import { env } from 'cloudflare:test';

type DurableUserStub = DurableObjectStub<import('../src/do/user/durable-user').DurableUser>;

export async function createTestUser(id: string, name: string): Promise<DurableUserStub> {
  const stub = env.DURABLE_USER.getByName(id);

  await stub.createUser({
    id,
    name,
    email: `${name.toLowerCase()}@test.com`,
    emailVerified: true,
    image: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return stub;
}
