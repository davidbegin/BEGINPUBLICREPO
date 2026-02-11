import { hc } from 'hono/client';
import type { AppType } from 'api/src/contract';

/**
 * Creates a typed Hono RPC client that forwards the CF Access JWT
 * to the API. Used exclusively within server functions.
 */
export function createApiClient(apiUrl: string, cfAccessJwt: string) {
  return hc<AppType>(apiUrl, {
    headers: { 'Cf-Access-Jwt-Assertion': cfAccessJwt },
  });
}
