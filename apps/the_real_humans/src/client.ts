// NOTE: This file DOES NOT NEED TO ASSERT THE RESPONSE TYPE.
// WE CAN JUST USE TYPESCRIPT INFERENCE TO GET THE RESPONSE TYPE. DO NOT ADD CRAZY STUFF IN THIS FILE.
// THE APP TYPE ALREADY HELPS US AND GIVES US EVERYTHING WE NEED.

import { hc } from 'hono/client';
import type { AppType } from 'api/src/contract';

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
    throw new Error(body.error);
  }

  throw new Error(fallback);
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

export { client };
