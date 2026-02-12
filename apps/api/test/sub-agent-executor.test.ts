import { describe, it, expect, beforeAll } from 'vitest';
import { Hono } from 'hono';
import { subAgentExecutor } from '../src/middleware/sub-agent-executor';
import { cfAccessGuard, type CfAccessEnv, type CfAccessVariables } from '../src/middleware/cf-access';
import type { SubAgentVariables } from '../src/middleware/sub-agent-executor';

describe('SubAgent Executor Middleware', () => {
  type TestEnv = { Bindings: Env & CfAccessEnv; Variables: CfAccessVariables & SubAgentVariables };
  let testApp: Hono<TestEnv>;

  beforeAll(() => {
    testApp = new Hono<TestEnv>()
      .use('*', cfAccessGuard())
      .use('*', subAgentExecutor())
      .get('/test/success', (c) => {
        return c.json({ message: 'success' });
      })
      .post('/test/error', () => {
        throw new Error('Intentional test error');
      });
  });

  it('should add command ID and duration headers to successful responses', async () => {
    const req = new Request('http://localhost/test/success', {
      method: 'GET',
    });

    const res = await testApp.fetch(req, {
      CF_ACCESS_AUD: undefined, // Dev mode bypass
      CF_ACCESS_TEAM_DOMAIN: undefined,
      ENVIRONMENT: 'development',
    } as Env);

    expect(res.status).toBe(200);
    expect(res.headers.get('X-Command-Id')).toBeTruthy();
    expect(res.headers.get('X-Command-Duration-Ms')).toBeTruthy();

    const commandId = res.headers.get('X-Command-Id');
    expect(commandId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );

    const duration = res.headers.get('X-Command-Duration-Ms');
    expect(Number(duration)).toBeGreaterThanOrEqual(0);
  });

  it('should handle errors gracefully and still add tracking headers', async () => {
    const req = new Request('http://localhost/test/error', {
      method: 'POST',
    });

    const res = await testApp.fetch(req, {
      CF_ACCESS_AUD: undefined,
      CF_ACCESS_TEAM_DOMAIN: undefined,
    } as Env);

    // The error should be caught by the sub-agent executor
    expect(res.status).toBe(500);
    expect(res.headers.get('X-Command-Id')).toBeTruthy();
    expect(res.headers.get('X-Command-Duration-Ms')).toBeTruthy();

    const body = await res.json<{ error: string; details?: string }>();
    expect(body.error).toBe('Command execution failed');
    expect(body.details).toBe('Intentional test error');
  });

  it('should set commandId in context for handlers to access', async () => {
    const testAppWithCommandId = new Hono<{ Bindings: Env }>()
      .use('*', cfAccessGuard())
      .use('*', subAgentExecutor())
      .get('/test/command-id', (c) => {
        const commandId = c.get('commandId');
        return c.json({ commandId });
      });

    const req = new Request('http://localhost/test/command-id', {
      method: 'GET',
    });

    const res = await testAppWithCommandId.fetch(req, {
      CF_ACCESS_AUD: undefined,
      CF_ACCESS_TEAM_DOMAIN: undefined,
    } as Env);

    expect(res.status).toBe(200);
    const body = await res.json<{ commandId: string }>();
    expect(body.commandId).toBeTruthy();
    expect(body.commandId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );

    // Command ID in body should match header
    expect(body.commandId).toBe(res.headers.get('X-Command-Id'));
  });
});
