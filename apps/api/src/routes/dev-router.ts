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
    .get("*", function(c) {
        return c.json({ error: "you probably are looking for POST... idiot" }, 404);
    })

  return router;
}
