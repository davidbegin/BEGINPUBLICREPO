import type { Context, Next } from 'hono';

const DEFAULT_MAX_REQUEST_BODY_BYTES = 1024;

async function isRequestBodyTooLarge(request: Request, maxBytes: number): Promise<boolean> {
  const contentLengthValue = request.headers.get('content-length');
  if (contentLengthValue !== null) {
    const contentLength = Number(contentLengthValue);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return true;
    }
  }

  if (request.body === null) {
    return false;
  }

  const bodyReader = request.clone().body?.getReader();
  if (bodyReader === undefined) {
    return false;
  }

  let size = 0;
  while (true) {
    const chunk = await bodyReader.read();
    if (chunk.done) {
      return false;
    }

    size += chunk.value.byteLength;
    if (size > maxBytes) {
      await bodyReader.cancel();
      return true;
    }
  }
}

export function tooLargeRequestBodyGuard(maxBytes = DEFAULT_MAX_REQUEST_BODY_BYTES) {
  return async (c: Context, next: Next) => {
    if (await isRequestBodyTooLarge(c.req.raw, maxBytes)) {
      return c.json({ error: `Request body exceeds ${maxBytes} bytes limit.` }, 413);
    }

    return next();
  };
}
