import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { createApiClient } from '../api-client';

const API_URL = process.env.API_URL ?? 'http://localhost:8787';

function requireJwt(): string {
  const jwt = getRequestHeader('Cf-Access-Jwt-Assertion');
  if (!jwt) {
    throw new Error('Missing Cf-Access-Jwt-Assertion header — is CF Access configured?');
  }
  return jwt;
}

const fetchUsersSchema = z.object({
  page: z.number().optional(),
  limit: z.number().optional(),
  search: z.string().optional(),
});

export const fetchUsers = createServerFn({ method: 'GET' })
  .inputValidator(fetchUsersSchema)
  .handler(async ({ data }) => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.users.$get({
      query: {
        page: String(data.page ?? 1),
        limit: String(data.limit ?? 20),
        search: data.search ?? '',
      },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch users');
    }
    return res.json();
  });

const fetchUserSchema = z.object({
  userId: z.string().min(1),
});

export const fetchUser = createServerFn({ method: 'GET' })
  .inputValidator(fetchUserSchema)
  .handler(async ({ data }) => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.users[':userId'].$get({
      param: { userId: data.userId },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch user');
    }
    return res.json();
  });

const banUserSchema = z.object({
  userId: z.string().min(1),
  reason: z.string().optional(),
});

export const banUser = createServerFn({ method: 'POST' })
  .inputValidator(banUserSchema)
  .handler(async ({ data }) => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.users[':userId'].ban.$post({
      param: { userId: data.userId },
      json: { reason: data.reason },
    });
    if (!res.ok) {
      throw new Error('Failed to ban user');
    }
    return res.json();
  });

const unbanUserSchema = z.object({
  userId: z.string().min(1),
});

export const unbanUser = createServerFn({ method: 'POST' })
  .inputValidator(unbanUserSchema)
  .handler(async ({ data }) => {
    const jwt = requireJwt();
    const client = createApiClient(API_URL, jwt);

    const res = await client.api.admin.users[':userId'].unban.$post({
      param: { userId: data.userId },
    });
    if (!res.ok) {
      throw new Error('Failed to unban user');
    }
    return res.json();
  });
