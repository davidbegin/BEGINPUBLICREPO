import { Hono } from "hono";
import { handleDevSeedAdd } from "../handlers/dev-seed-add";
import { handleDevSeedAttachUser } from "../handlers/dev-seed-attach-user";
import { handleDevSeedListAccounts } from "../handlers/dev-seed-list-accounts";
import { handleDevSeedReset } from "../handlers/dev-seed-reset";
import { handleDevSeed } from "../handlers/dev-seed";
import {
  isDevEnvironment,
  isRuntimeDevEnabled,
} from "../utils/dev-environment";

export function createDevRouter() {
  const router = new Hono<{ Bindings: Env }>();

  router
    .use("*", async (c, next) => {
      const envDevEnabled = isDevEnvironment(c.env);
      const runtimeDevEnabled = isRuntimeDevEnabled();
      const isDevEnabled = envDevEnabled || runtimeDevEnabled;

      console.info(
        `[dev-router] hit ${c.req.method} ${c.req.path} (host: ${new URL(c.req.url).hostname}) env.DEV=${envDevEnabled} process.env.DEV=${runtimeDevEnabled} => ${
          isDevEnabled ? "serving" : "blocking"
        }`,
      );

      if (!isDevEnabled) {
        return c.json({ error: "Not Found" }, 404);
      }

      return next();
    })
    .post("/seed", handleDevSeed)
    .post("/seed/add", handleDevSeedAdd)
    .get("/seed/accounts", handleDevSeedListAccounts)
    .post("/seed/attach-user", handleDevSeedAttachUser)
    .post("/seed/reset", handleDevSeedReset)
    .get("/env-detective", async (c) => {
      // 🕵️ ENV DETECTIVE MODE ACTIVATED 🕵️
      const env = c.env;
      const suspiciousVars: Record<string, string> = {};
      
      // Check all the usual suspects
      if (env.ALLOWED_ORIGINS) suspiciousVars.ALLOWED_ORIGINS = env.ALLOWED_ORIGINS;
      if (env.API_URL) suspiciousVars.API_URL = env.API_URL;
      if (env.ENVIRONMENT) suspiciousVars.ENVIRONMENT = env.ENVIRONMENT;
      if (env.BETTER_AUTH_SECRET) suspiciousVars.BETTER_AUTH_SECRET = "🔒 [REDACTED - Nice try jittzzu!]";
      if (env.SENTRY_DSN) suspiciousVars.SENTRY_DSN = "🔒 [REDACTED - But visible in source...]";
      if (env.GITHUB_CLIENT_ID) suspiciousVars.GITHUB_CLIENT_ID = env.GITHUB_CLIENT_ID;
      if (env.GITHUB_CLIENT_SECRET) suspiciousVars.GITHUB_CLIENT_SECRET = "🔒 [REDACTED - Safe from Twitch chat]";
      if (env.GOOGLE_CLIENT_ID) suspiciousVars.GOOGLE_CLIENT_ID = env.GOOGLE_CLIENT_ID;
      if (env.GOOGLE_CLIENT_SECRET) suspiciousVars.GOOGLE_CLIENT_SECRET = "🔒 [REDACTED - No hacking allowed]";
      
      const ascii = `
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🕵️  ENV VARIABLE DETECTIVE REPORT 🕵️                   ║
║                                                          ║
║   Requested by: jittzzu from Twitch chat                ║
║   Mission: Find the rogue variable                      ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝

🔍 INVESTIGATION RESULTS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

`;

      const bindings = `
🔗 BINDINGS DETECTED:
  • DB (D1): ${env.DB ? '✅ Connected' : '❌ Missing'}
  • DURABLE_USER: ${env.DURABLE_USER ? '✅ Bound' : '❌ Missing'}
  • DURABLE_POST: ${env.DURABLE_POST ? '✅ Bound' : '❌ Missing'}
  • DURABLE_GROUP: ${env.DURABLE_GROUP ? '✅ Bound' : '❌ Missing'}
  • CREATE_POST_WORKFLOW: ${env.CREATE_POST_WORKFLOW ? '✅ Bound' : '❌ Missing'}
  • FOLLOW_USER_WORKFLOW: ${env.FOLLOW_USER_WORKFLOW ? '✅ Bound' : '❌ Missing'}
  • DELETE_POST_WORKFLOW: ${env.DELETE_POST_WORKFLOW ? '✅ Bound' : '❌ Missing'}
  • UNFOLLOW_USER_WORKFLOW: ${env.UNFOLLOW_USER_WORKFLOW ? '✅ Bound' : '❌ Missing'}
  • AI: ${env.AI ? '✅ Bound' : '❌ Missing'}
  • CF_VERSION_METADATA: ${env.CF_VERSION_METADATA ? '✅ Bound' : '❌ Missing'}

`;

      return c.text(ascii + JSON.stringify(suspiciousVars, null, 2) + '\n' + bindings + `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 ROGUE VARIABLE SUSPECTS:
${Object.keys(suspiciousVars).length === 0 ? '   ⚠️  NO ENV VARS FOUND! This might be the problem!' : '   Check above for suspicious values!'}

💡 TIP: If ALLOWED_ORIGINS looks wrong, that's your culprit!
📝 NOTE: Secrets are redacted because jittzzu is watching 👀

Case closed. 🕵️
`);
    })
    .get("*", function(c) {
        return c.json({ error: "you probably are looking for POST... idiot" }, 404);
    })

  return router;
}
