import { getRequestHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { createApiClient } from '../api-client';

const errorResponseSchema = z.object({
  error: z.string(),
});

export const API_URL = process.env.API_URL ?? 'http://localhost:8787';

function requireCfAccessJwt(): string {
  const jwt = getRequestHeader('Cf-Access-Jwt-Assertion');
  if (!jwt) {
    throw new Error('Missing Cf-Access-Jwt-Assertion header — is CF Access configured?');
  }
  return jwt;
}

export function createAdminApiClient() {
  return createApiClient(API_URL, requireCfAccessJwt());
}

export async function adminApiFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set('Cf-Access-Jwt-Assertion', requireCfAccessJwt());
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers,
  });
}

export async function throwApiError(res: Response, fallback: string): Promise<never> {
  const payload: unknown = await res.json().catch(() => undefined);
  const parsed = errorResponseSchema.safeParse(payload);
  throw new Error(parsed.success ? parsed.data.error : fallback);
}
