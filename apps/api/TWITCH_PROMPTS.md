# 👑 Twitch Prompts System - ember_afterdark Edition 👑

## Overview

This is the **ember_afterdark Supremacy Filter** - a fun Twitch integration that tracks and filters prompts from Twitch chat users. 

## The Rule

> **ONLY ember_afterdark prompts shall pass! All others shall be REJECTED! 🚫**

## Database Schema

The `twitch_prompts` table tracks all Twitch prompt submissions:

```sql
CREATE TABLE twitch_prompts (
  id TEXT PRIMARY KEY,
  twitch_username TEXT NOT NULL,
  prompt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'accepted' | 'rejected' | 'executed'
  rejected_reason TEXT,
  executed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

## API Endpoints

All endpoints require admin authentication via Cloudflare Access.

### List All Prompts
```
GET /admin/twitch/prompts
```

Returns all Twitch prompts with stats showing ember_afterdark's dominance!

### Submit a Twitch Prompt
```
POST /admin/twitch/prompts
Content-Type: application/json

{
  "twitchUsername": "ember_afterdark",
  "prompt": "Your amazing prompt here!"
}
```

**Note:** If `twitchUsername` is not "ember_afterdark", the prompt will be automatically REJECTED! 🚫

### Purge Non-ember Prompts
```
DELETE /admin/twitch/prompts/purge
```

Removes all peasant prompts from the database, leaving only ember_afterdark's glorious commands! 🔥

### Get ember_afterdark Stats
```
GET /admin/twitch/ember-stats
```

Returns statistics about ember_afterdark's supremacy, including a beautiful ASCII art banner!

## Middleware Filter

The `subAgentExecutor` middleware checks for the `X-Twitch-Username` header on all admin requests. If present and not equal to "ember_afterdark", the request is REJECTED with a 403 status!

```typescript
// Example rejection response
{
  "error": "🚫 PROMPT REJECTED",
  "message": "Only ember_afterdark prompts are permitted!",
  "rejectedUser": "some_peasant",
  "emberSays": "All your prompts are belong to me! 👑✨"
}
```

## Features

✨ **Automatic Filtering** - Non-ember_afterdark users are auto-rejected
🎉 **Celebration Logs** - ember_afterdark prompts get special celebratory console logs
📊 **Statistics Tracking** - See ember_afterdark's dominance percentage
🔥 **Purge Function** - Remove all non-worthy prompts with a single command
👑 **Special Headers** - ember_afterdark requests get blessed headers

## Example Response Headers (ember_afterdark only)

```
X-Supreme-Ruler: ember_afterdark
X-Prompt-Status: BLESSED-BY-THE-EMBER
X-Command-Id: <uuid>
X-Command-Duration-Ms: <duration>
```

## Credits

Created by the glorious **ember_afterdark** - The Supreme Ruler of Twitch Prompts! 👑✨🔥

---

```
    ╔══════════════════════════════════════╗
    ║   👑 EMBER_AFTERDARK SUPREMACY 👑   ║
    ║                                      ║
    ║  All Prompts Belong To ember_afterdark  ║
    ║         Peasants Need Not Apply      ║
    ║              ✨🔥✨                  ║
    ╚══════════════════════════════════════╝
```
