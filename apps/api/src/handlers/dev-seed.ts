import type { Context } from 'hono';
import {
  devSeedRequestSchema,
  devSeedResponseSchema,
  resolveDevSeedConfig,
  type DevSeedRequest,
  type DevSeedResponse,
} from '../dev/seed-contract';
import { generateSeedGraphFixtures } from '../dev/seed-fixtures';
import { applyFollowGraph, applySeedPosts, initializeSeedUsersInDo, upsertSeedUsers } from '../dev/seed-runtime';

type ParseSeedRequestBodyResult =
  | {
      ok: false;
      response: Response;
    }
  | {
      ok: true;
      body: DevSeedRequest;
    };

async function parseSeedRequestBody(c: Context<{ Bindings: Env }>): Promise<ParseSeedRequestBodyResult> {
  const rawBody = await c.req.json().catch(() => ({}));
  const parsedBody = devSeedRequestSchema.safeParse(rawBody);

  if (!parsedBody.success) {
    return {
      ok: false,
      response: c.json({ error: 'Invalid request body', details: parsedBody.error.flatten() }, 400),
    };
  }

  return {
    ok: true,
    body: parsedBody.data,
  };
}

export async function handleDevSeed(c: Context<{ Bindings: Env }>) {
  const parsedBody = await parseSeedRequestBody(c);
  if (!parsedBody.ok) {
    return parsedBody.response;
  }

  const config = resolveDevSeedConfig(parsedBody.body);
  const fixtures = generateSeedGraphFixtures(config);

  const usersUpserted = await upsertSeedUsers(c.env, fixtures.users);
  const usersInitializedInDo = await initializeSeedUsersInDo(c.env, fixtures.users);
  const followSummary = await applyFollowGraph(c.env, fixtures.follows);
  const postSummary = await applySeedPosts(c.env, fixtures.posts);

  const payload = {
    ok: true,
    config,
    summary: {
      usersRequested: fixtures.users.length,
      usersUpserted,
      usersInitializedInDo,
      followsRequested: fixtures.follows.length,
      followsCreated: followSummary.created,
      followsHealed: followSummary.healed,
      followsSkipped: followSummary.skipped,
      postsRequested: fixtures.posts.length,
      postsCreated: postSummary.created,
      postsSkipped: postSummary.skipped,
    },
  } satisfies DevSeedResponse;

  const parsedPayload = devSeedResponseSchema.safeParse(payload);
  if (!parsedPayload.success) {
    return c.json({ error: 'Invalid seed response shape' }, 500);
  }

  return c.json(parsedPayload.data);
}
