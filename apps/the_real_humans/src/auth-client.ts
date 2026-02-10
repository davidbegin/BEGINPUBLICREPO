import { createAuthClient } from 'better-auth/react';

const apiUrl = import.meta.env.ZE_PUBLIC_PUBLIC_API_URL ?? 'http://localhost:8787';

export const authClient = createAuthClient({
  baseURL: apiUrl,
  fetchOptions: {
    credentials: 'include',
  },
});
