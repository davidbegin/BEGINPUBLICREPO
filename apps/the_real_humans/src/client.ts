import { hc } from 'hono/client';
import type { AppType } from 'api/src/contract';

const apiUrl = import.meta.env.ZE_PUBLIC_PUBLIC_API_URL ?? 'http://localhost:8787';
const client = hc<AppType>(apiUrl);
export { client };
