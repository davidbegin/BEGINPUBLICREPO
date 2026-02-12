# DurableUser Knowledge Base

One instance per user, keyed by `user.id` via `getByName(userId)`.

## Storage Split

| API                                        | Backed by                    | Used for                                           |
| ------------------------------------------ | ---------------------------- | -------------------------------------------------- |
| Sync KV (`ctx.storage.kv`)                 | Hidden `_cf_KV` SQLite table | User profile (`User` from better-auth)             |
| Drizzle SQL (`drizzle-orm/durable-sqlite`) | DO SQLite directly           | Relational tables: post, feed, follower, following |

Both APIs share the same underlying SQLite database in the DO instance.

## Schema (drizzle/)

4 tables, all with `text` PK + `integer` timestamp:

| Table       | PK             | Represents                                              |
| ----------- | -------------- | ------------------------------------------------------- |
| `post`      | `post_id`      | Posts this user authored (references, not full content) |
| `feed`      | `post_id`      | Posts this user should see (followed users')             |
| `follower`  | `follower_id`  | Who follows this user                                   |
| `following` | `following_id` | Who this user follows                                   |

All inserts use `onConflictDoNothing` for idempotency (defense against workflow replay).

## Migrations

- Config: `drizzle/drizzle.config.ts` (dialect: sqlite)
- SQL files in `drizzle/migrations/`, imported as text via wrangler `rules`
- Bundled in `drizzle/migrations.ts` as a plain object for `migrate(db, migrations)`
- Run at construction time inside `blockConcurrencyWhile`

To add a migration: edit `drizzle/schema.ts` -> `pnpm dlx drizzle-kit generate --config src/do/user/drizzle/drizzle.config.ts` -> add import to `drizzle/migrations.ts`.

## Static Helper

`DurableUser.getUser(env, user)` — gets-or-creates a DO instance, ensures user profile is stored. Used by handlers to obtain a typed stub.

## Methods

| Method            | Writes to         | Called by                                               |
| ----------------- | ----------------- | ------------------------------------------------------- |
| `createUser`      | KV (`user`)       | `getUser` static, handlers                              |
| `createPost`      | `post` table      | CreatePostWorkflow step 2, handler                      |
| `removePost`      | `post` table      | DeletePostWorkflow, CreatePostWorkflow rollback         |
| `listPosts`       | —                 | `handleListMyPosts`                                     |
| `addToFeed`       | `feed` table      | CreatePostWorkflow follower fan-out                      |
| `removeFromFeed`  | `feed` table      | DeletePostWorkflow fan-out                              |
| `listFeed`        | —                 | **No route yet**                                        |
| `insertFollowerUserId`     | `follower` table  | FollowUserWorkflow                                      |
| `removeFollower`  | `follower` table  | UnfollowUserWorkflow                                    |
| `getFollowers`    | —                 | CreatePostWorkflow (fan-out lookup), DeletePostWorkflow |
| `addFollowing`    | `following` table | FollowUserWorkflow                                      |
| `removeFollowing` | `following` table | UnfollowUserWorkflow                                    |
| `getFollowing`    | —                 | **No route yet**                                        |
| `getStoredUser`   | —                 | Handlers                                                |

## DurablePost (sibling: `../posts/`)

One instance per post, keyed by `postId`. Sync KV only (no drizzle). Stores full `Post` object.

- `createPost` — writes KV + kicks off `CREATE_POST_WORKFLOW`. Throws if called twice (single-post-per-DO).
- `restorePost` — writes KV without triggering workflow. **Only for rollback.** Using `createPost` in rollback causes infinite workflow loop.
- `deletePost` / `getPost` — simple KV operations.

* Do not normalize top friends except when deleting one of the top friends.
