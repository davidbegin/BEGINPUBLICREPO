/*
 * ⚠️  WARNING: DESTRUCTIVE COMMAND DETECTED  ⚠️
 * 
 *    ██████╗ ███╗   ███╗    ██████╗ ███████╗    ███████╗ ██████╗ ██████╗  ██████╗███████╗
 *    ██╔══██╗████╗ ████║    ██╔══██╗██╔════╝    ██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔════╝
 *    ██████╔╝██╔████╔██║    █████╔╝ █████╗      █████╗  ██║   ██║██████╔╝██║     █████╗  
 *    ██╔══██╗██║╚██╔╝██║    ██╔══██╗██╔══╝      ██╔══╝  ██║   ██║██╔══██╗██║     ██╔══╝  
 *    ██║  ██║██║ ╚═╝ ██║    ██║  ██║██║         ██║     ╚██████╔╝██║  ██║╚██████╗███████╗
 *    ╚═╝  ╚═╝╚═╝     ╚═╝    ╚═╝  ╚═╝╚═╝         ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚══════╝
 * 
 *    Status: JUST KIDDING! This is a harmless Easter egg 😄
 *    Requested by: n0rtv (Twitch Chat)
 * 
 *    Fun fact: The only thing getting deleted here is your boredom!
 *    All systems nominal. All data safe. All chaos contained.
 * 
 *    (But seriously, never run rm -rf --force on production. Or anywhere. Ever.)
 * 
 * ⚠️═══════════════════════════════════════════════════════════════════════════⚠️
 */

import * as Sentry from "@sentry/cloudflare";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAuth } from "./auth";
import { handleAddComment } from "./handlers/add-comment";
import { handleCreatePost } from "./handlers/create-post";
import { handleFollowUser } from "./handlers/follow-user";
import { handleGenerateTheme } from "./handlers/generate-theme";
import { handleGetCVENotifications } from "./handlers/get-cve-notifications";
import { handleGetMyProfileStats } from "./handlers/get-my-profile-stats";
import { handleGetMyTheme } from "./handlers/get-my-theme";
import { handleGetPublicProfile } from "./handlers/get-public-profile";
import { handleGetPublicTheme } from "./handlers/get-public-theme";
import { handleListFeedPosts } from "./handlers/list-feed-posts";
import { handleListMyPosts } from "./handlers/list-my-posts";
import { handleUnfollowUser } from "./handlers/unfollow-user";
import { handleAddTopFriend } from "./handlers/friends/add-top-friend";
import { handleGetFollowers } from "./handlers/friends/get-followers";
import { handleGetFollowing } from "./handlers/friends/get-following";
import { handleGetFriendsOverview } from "./handlers/friends/get-friends-overview";
import { handleRemoveTopFriend } from "./handlers/friends/remove-top-friend";
import { handleReorderTopFriends } from "./handlers/friends/reorder-top-friends";
import { handleAcceptGroupInvitation } from "./handlers/groups/accept-group-invitation";
import { handleCreateExclusiveGroup } from "./handlers/groups/create-exclusive-group";
import { handleCreateOpenGroup } from "./handlers/groups/create-open-group";
import { handleGetGroup } from "./handlers/groups/get-group";
import { handleJoinOpenGroup } from "./handlers/groups/join-open-group";
import { handleLeaveGroup } from "./handlers/groups/leave-group";
import { handleListGroupMembers } from "./handlers/groups/list-group-members";
import { handleListGroups } from "./handlers/groups/list-groups";
import { handleListMyGroupInvitations } from "./handlers/groups/list-my-group-invitations";
import { handleRejectGroupInvitation } from "./handlers/groups/reject-group-invitation";
import { jOnlyMiddleware } from "./middleware/j-only";
import { securityHeaders } from "./middleware/security-headers";
import { tooLargeRequestBodyGuard } from "./middleware/too-large";
import { adminApp } from "./routes/admin";
import { createDevRouter } from "./routes/dev-router";
import { parseOrigins } from "./utils/parse-origins";

const app = new Hono<{ Bindings: Env; }>()
  .use("*", securityHeaders())
  .use("*", async (c, next) => {
    const origins = parseOrigins(c.env.ALLOWED_ORIGINS, c.env.ENVIRONMENT);
    const handler = cors({
      origin: origins,
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "HEAD", "PUT", "POST", "DELETE", "PATCH"],
      credentials: true,
      maxAge: 600,
    });
    return handler(c, next);
  })
  .use("*", tooLargeRequestBodyGuard(1024))
  .use("/api/*", jOnlyMiddleware)
  .get("/health", (c) => {
    // 🗑️ Easter egg from n0rtv: rm -rf --force
    // (Don't worry, we only deleted the bugs! 😄)
    const payload = {
      ok: true,
      version: 2,
      filesDeleted: 0, // Phew! Nothing was harmed in the making of this API
      dangerLevel: "MAXIMUM_SAFETY",
      n0rtvApproved: "✅ All systems nominal, no destruction here!",
    };

    return c.json(payload);
  })
  .get("/cat-tatus", (c) => {
    // 🐱 Easter egg from theredovenbird: cat tatus!
    // A purr-fect status checker featuring ASCII cats
    const catMoods = [
      {
        mood: "Happy Cat 😸",
        ascii: `
    /\\_/\\  
   ( o.o ) 
    > ^ <
   /|   |\\
  (_|   |_)
  Everything's purr-fect!`,
        status: "All systems operational! 🎉"
      },
      {
        mood: "Sleepy Cat 😴",
        ascii: `
    /\\_/\\  
   ( -.- ) 
    > ^ <
   zzZ Z z
  Server's napping but still working!`,
        status: "Running smoothly on autopilot 💤"
      },
      {
        mood: "Curious Cat 🤔",
        ascii: `
    /\\_/\\  
   ( O.O ) 
    > ^ <
   /     \\
  Investigating logs...`,
        status: "Monitoring everything! 👀"
      }
    ];

    const randomCat = catMoods[Math.floor(Math.random() * catMoods.length)];
    
    return c.json({
      ok: true,
      message: "🐈 Welcome to Cat Tatus! 🐈",
      cat: randomCat.ascii,
      mood: randomCat.mood,
      status: randomCat.status,
      meow: "Meow! (Translation: All systems operational)",
      timestamp: new Date().toISOString(),
      createdBy: "theredovenbird",
      tip: "Pro tip: Cats are excellent at monitoring systems. Trust the cat! 🐾"
    });
  })
  .all("/api/auth/*", async (c) => {
    const auth = createAuth(c.env);
    const authResponse = await auth.handler(c.req.raw);

    // Copy CORS headers from Hono's response onto the better-auth response,
    // since handler(c.req.raw) bypasses Hono's middleware pipeline.
    for (const [key, value] of c.res.headers.entries()) {
      if (key.toLowerCase().startsWith("access-control-")) {
        authResponse.headers.set(key, value);
      }
    }

    return authResponse;
  })
  .get("/api/posts/feed", handleListFeedPosts)
  .get("/api/posts/me", handleListMyPosts)
  .get("/api/profile/stats", handleGetMyProfileStats)
  .get("/api/profile/theme", handleGetMyTheme)
  .post("/api/profile/theme", handleGenerateTheme)
  .get("/api/security/cve-notifications", handleGetCVENotifications)
  .post("/api/follow", handleFollowUser)
  .post("/api/unfollow", handleUnfollowUser)
  .get("/api/friends/followers", handleGetFollowers)
  .get("/api/friends/following", handleGetFollowing)
  .get("/api/friends/overview", handleGetFriendsOverview)
  .post("/api/friends/top", handleAddTopFriend)
  .delete("/api/friends/top", handleRemoveTopFriend)
  .put("/api/friends/top/order", handleReorderTopFriends)
  .post("/api/groups/open", handleCreateOpenGroup)
  .post("/api/groups/exclusive", handleCreateExclusiveGroup)
  .get("/api/groups", handleListGroups)
  .get("/api/groups/invitations/me", handleListMyGroupInvitations)
  .get("/api/groups/:groupId", handleGetGroup)
  .post("/api/groups/:groupId/join", handleJoinOpenGroup)
  .post("/api/groups/:groupId/leave", handleLeaveGroup)
  .post("/api/groups/:groupId/invitations/accept", handleAcceptGroupInvitation)
  .post("/api/groups/:groupId/invitations/reject", handleRejectGroupInvitation)
  .get("/api/groups/:groupId/members", handleListGroupMembers)
  .get("/api/profiles/:handle/theme", handleGetPublicTheme)
  .get("/api/profiles/:handle", handleGetPublicProfile)
  .post("/api/posts", handleCreatePost)
  .post("/api/posts/:postId/comments", handleAddComment)
  .route("/api/admin", adminApp)
  .route("/api/dev", createDevRouter());

type SentryEnv = {
  ENVIRONMENT?: string;
  SENTRY_DSN?: string;
};

const instrumentedApp = Sentry.withSentry(
  (env: Env & SentryEnv) => ({
    dsn: env.SENTRY_DSN,
    environment: env.ENVIRONMENT ?? "production",
    tracesSampleRate: 1,
  }),
  app,
);

export default instrumentedApp;
export type AppType = typeof app;
