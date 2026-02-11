// NOTE: This file DOES NOT NEED TO ASSERT THE RESPONSE TYPE.
// WE CAN JUST USE TYPESCRIPT INFERENCE TO GET THE RESPONSE TYPE. DO NOT ADD CRAZY STUFF IN THIS FILE.
// THE APP TYPE ALREADY HELPS US AND GIVES US EVERYTHING WE NEED.

import { hc } from 'hono/client';
import type { AppType } from 'api/src/contract';
import type { PublicProfileResponse } from './types/public-profile';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export class UserNotFoundError extends ApiError {
  handle: string;

  constructor(handle: string, message = 'Profile not found') {
    super(404, message);
    this.name = 'UserNotFoundError';
    this.handle = handle;
  }
}

const apiUrl = import.meta.env.ZE_PUBLIC_PUBLIC_API_URL ?? 'http://localhost:8787';
const client = hc<AppType>(apiUrl, {
  fetch: (input: RequestInfo | URL, init?: RequestInit) =>
    fetch(input, { ...init, credentials: 'include' }),
});

async function parseApiError(res: Response, fallback: string): Promise<never> {
  const body: unknown = await res.json().catch(() => undefined);
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    throw new ApiError(res.status, body.error);
  }

  throw new ApiError(res.status, fallback);
}

async function getApiErrorMessage(res: Response, fallback: string): Promise<string> {
  const body: unknown = await res.json().catch(() => undefined);
  if (
    typeof body === 'object' &&
    body !== null &&
    'error' in body &&
    typeof body.error === 'string'
  ) {
    return body.error;
  }

  return fallback;
}

export async function getFeedPosts({
  signal,
}: {
  signal?: AbortSignal;
} = {}) {
  const res = await client.api.posts.feed.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return null;
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load feed');
  }

  return (await res.json()).posts;
}

export async function getMyPosts({
  signal,
}: {
  signal?: AbortSignal;
} = {}) {
  const res = await client.api.posts.me.$get(undefined, {
    init: { signal },
  });

  if (res.status === 401) {
    return [];
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load posts');
  }

  return (await res.json()).posts;
}

export async function createPost(content: string) {
  const res = await client.api.posts.$post({
    json: { content },
  });

  if (!res.ok) {
    return parseApiError(res, 'Failed to create post');
  }
}

export async function getPublicProfile(
  handle: string,
  {
    signal,
  }: {
    signal?: AbortSignal;
  } = {},
): Promise<PublicProfileResponse> {
  const res = await client.api.profiles[':handle'].$get(
    {
      param: { handle },
    },
    {
      init: { signal },
    },
  );

  if (res.status === 404) {
    const message = await getApiErrorMessage(res, 'Profile not found');
    throw new UserNotFoundError(handle, message);
  }

  if (!res.ok) {
    return parseApiError(res, 'Failed to load profile');
  }

  return res.json();
}

export { client };
