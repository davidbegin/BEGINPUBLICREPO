import { once } from 'node:events';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { healthcheckResponseSchema } from 'api-contract';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const port = 18788;
const baseUrl = `http://127.0.0.1:${port}`;

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

test('wrangler dev serves the healthcheck endpoint', async (t) => {
  const wrangler = spawn(
    'pnpm',
    ['exec', 'wrangler', 'dev', '--port', String(port), '--ip', '127.0.0.1'],
    {
      cwd: projectRoot,
      env: {
        ...process.env,
        CI: 'true',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  let logs = '';
  wrangler.stdout.on('data', (chunk: Buffer) => {
    logs += chunk.toString();
  });
  wrangler.stderr.on('data', (chunk: Buffer) => {
    logs += chunk.toString();
  });

  t.after(async () => {
    if (wrangler.exitCode !== null) {
      return;
    }

    wrangler.kill('SIGTERM');
    await Promise.race([once(wrangler, 'exit'), sleep(5_000)]);

    if (wrangler.exitCode === null) {
      wrangler.kill('SIGKILL');
      await once(wrangler, 'exit');
    }
  });

  const deadline = Date.now() + 45_000;
  let response: Response | null = null;

  while (Date.now() < deadline) {
    try {
      response = await fetch(`${baseUrl}/healthcheck`);

      if (response.ok) {
        break;
      }
    } catch {
      // Wrangler may still be booting.
    }

    if (wrangler.exitCode !== null) {
      break;
    }

    await sleep(300);
  }

  assert.notEqual(wrangler.exitCode, 1, `wrangler dev failed to start:\n${logs}`);
  assert.ok(response, `healthcheck did not respond before timeout:\n${logs}`);
  assert.equal(response.status, 200);

  const json = await response.json();
  const parsed = healthcheckResponseSchema.parse(json);
  assert.deepEqual(parsed, { ok: true });
});
