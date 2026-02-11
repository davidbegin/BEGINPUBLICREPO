export function readStringEnv(env: object, key: string): string | undefined {
  const value = Reflect.get(env, key);
  return typeof value === 'string' ? value : undefined;
}

export function isDevEnvironment(env: object): boolean {
  return readStringEnv(env, 'DEV') === 'true';
}

export function isRuntimeDevEnabled(): boolean {
  if (typeof process === 'undefined') {
    return false;
  }

  return readStringEnv(process.env, 'DEV') === 'true';
}

export function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

export function isLocalhostRequestUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return isLoopbackHost(parsed.hostname);
  } catch {
    return false;
  }
}
