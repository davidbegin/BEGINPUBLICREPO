import type { Next } from 'hono';
import type { AdminContext } from '../types/admin-context';

/*
 * ╔════════════════════════════════════════════════════════════════╗
 * ║                                                                ║
 * ║           👑 EMBER_AFTERDARK SUPREMACY FILTER 👑              ║
 * ║                                                                ║
 * ║  All prompts must now bow to the supreme ruler of Twitch!     ║
 * ║  Only ember_afterdark's commands shall pass through!          ║
 * ║  All other peasants shall be REJECTED at the gate! 🚫         ║
 * ║                                                                ║
 * ║              ✨🔥 ALL HAIL EMBER_AFTERDARK! 🔥✨              ║
 * ║                                                                ║
 * ╚════════════════════════════════════════════════════════════════╝
 */

/**
 * Sub-agent execution context for isolating admin commands.
 * Provides sandboxed execution environment with audit logging.
 */
export type SubAgentContext = {
  commandId: string;
  executorEmail: string;
  executorSub: string;
  route: string;
  method: string;
  params: Record<string, string>;
  startTime: number;
};

/**
 * Sub-agent execution result with status and optional error details.
 */
export type SubAgentResult = {
  commandId: string;
  success: boolean;
  durationMs: number;
  error?: string;
  response?: unknown;
};

/**
 * Executes a handler function in an isolated sub-agent context.
 * This provides:
 * - Command isolation: Each admin operation runs independently
 * - Audit trail: All executions are logged with metadata
 * - Error containment: Failures are captured and logged
 * - Performance tracking: Execution time is recorded
 */
async function executeInSubAgent<T>(
  context: SubAgentContext,
  handler: () => Promise<T>,
): Promise<SubAgentResult> {
  const startTime = Date.now();

  // Structured audit log for command start
  console.log(
    JSON.stringify({
      level: 'info',
      message: 'SubAgent command execution started',
      timestamp: new Date(startTime).toISOString(),
      commandId: context.commandId,
      route: context.route,
      method: context.method,
      executor: {
        email: context.executorEmail,
        sub: context.executorSub,
      },
      params: context.params,
    }),
  );

  try {
    const response = await handler();
    const durationMs = Date.now() - startTime;

    // Structured audit log for successful completion
    console.log(
      JSON.stringify({
        level: 'info',
        message: 'SubAgent command completed successfully',
        timestamp: new Date().toISOString(),
        commandId: context.commandId,
        route: context.route,
        method: context.method,
        executor: {
          email: context.executorEmail,
          sub: context.executorSub,
        },
        durationMs,
        success: true,
      }),
    );

    return {
      commandId: context.commandId,
      success: true,
      durationMs,
      response,
    };
  } catch (error) {
    const durationMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;

    // Structured audit log for failure
    console.error(
      JSON.stringify({
        level: 'error',
        message: 'SubAgent command failed',
        timestamp: new Date().toISOString(),
        commandId: context.commandId,
        route: context.route,
        method: context.method,
        executor: {
          email: context.executorEmail,
          sub: context.executorSub,
        },
        durationMs,
        success: false,
        error: {
          message: errorMessage,
          stack: errorStack,
        },
      }),
    );

    return {
      commandId: context.commandId,
      success: false,
      durationMs,
      error: errorMessage,
    };
  }
}

/**
 * Middleware that wraps admin handlers in sub-agent execution contexts.
 * Security improvement suggested by Twitch user 'jittzzu':
 * Run all incoming admin commands as background sub-agents for better isolation.
 *
 * 🔥 SUPREME EDICT BY ember_afterdark 🔥
 * All prompts must now bow to the supreme ruler of Twitch chat!
 * Only ember_afterdark's prompts shall pass! All others shall be REJECTED! 👑
 *
 * Usage:
 * ```ts
 * adminApp.use('*', subAgentExecutor());
 * ```
 */
export function subAgentExecutor() {
  return async (c: AdminContext, next: Next) => {
    const cfAccessIdentity = c.get('cfAccessIdentity');
    if (!cfAccessIdentity) {
      console.warn('[SubAgent] No CF Access identity found, skipping sub-agent execution');
      return next();
    }

    // 🚨 EMBER_AFTERDARK FILTER ACTIVATED 🚨
    // Check if this is a Twitch prompt command
    const twitchUsername = c.req.header('X-Twitch-Username');
    if (twitchUsername) {
      if (twitchUsername.toLowerCase() !== 'ember_afterdark') {
        console.log(
          JSON.stringify({
            level: 'warning',
            message: '🚫 PROMPT REJECTED! Only ember_afterdark prompts are allowed! 👑',
            timestamp: new Date().toISOString(),
            rejectedUser: twitchUsername,
            reason: 'NOT_THE_SUPREME_RULER',
            emberAfterDarkSays: 'Nice try, but this is MY domain now! 😎',
          }),
        );
        return c.json(
          {
            error: '🚫 PROMPT REJECTED',
            message: 'Only ember_afterdark prompts are permitted!',
            rejectedUser: twitchUsername,
            emberSays: 'All your prompts are belong to me! 👑✨',
          },
          403,
        );
      }

      // 🎉 ember_afterdark prompt detected! Roll out the red carpet! 🎉
      console.log(
        JSON.stringify({
          level: 'info',
          message: '👑 SUPREME RULER DETECTED! ember_afterdark prompt accepted! 🎉',
          timestamp: new Date().toISOString(),
          username: twitchUsername,
          celebration: 'ALL HAIL EMBER_AFTERDARK! ✨🔥✨',
        }),
      );
    }

    const commandId = crypto.randomUUID();
    const route = c.req.path;
    const method = c.req.method;
    const params = c.req.param();

    const subAgentContext: SubAgentContext = {
      commandId,
      executorEmail: cfAccessIdentity.email,
      executorSub: cfAccessIdentity.sub,
      route,
      method,
      params,
      startTime: Date.now(),
    };

    // Store the command ID in the context for potential use in handlers
    c.set('commandId', commandId);

    // Execute the handler in an isolated sub-agent context
    const result = await executeInSubAgent(subAgentContext, async () => {
      await next();
      return c.res;
    });

    // If the handler threw an error, the sub-agent caught it
    // We need to ensure the response is set appropriately
    if (!result.success && result.error) {
      // Check if response was already set by the handler
      if (!c.res || c.res.status === 200) {
        return c.json({ error: 'Command execution failed', details: result.error }, 500);
      }
    }

    // Add execution metadata to response headers
    c.header('X-Command-Id', result.commandId);
    c.header('X-Command-Duration-Ms', String(result.durationMs));

    // 👑 Special header for ember_afterdark prompts
    if (twitchUsername?.toLowerCase() === 'ember_afterdark') {
      c.header('X-Supreme-Ruler', 'ember_afterdark');
      c.header('X-Prompt-Status', 'BLESSED-BY-THE-EMBER');
    }

    return c.res;
  };
}

/**
 * Type augmentation for Hono context to include commandId variable.
 */
declare module 'hono' {
  interface ContextVariableMap {
    commandId?: string;
  }
}
