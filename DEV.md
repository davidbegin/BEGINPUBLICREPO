# Development Guide

## Environment Setup

.dev.vars
# DO NOT FORGET TO REMOVE TRAILING SLASH
ALLOWED_ORIGINS=http://localhost:8787,<your zephyr non changing url>
API_URL=http://localhost:8787
TWEET_...=ASK PRIME FOR THE KEYS

apps/the_real_humans/.env
ZE_PUBLIC_PUBLIC_API_URL=http://localhost:8787

## Task Notifications 🔔

Get audio notifications when tasks complete! (Thanks to Twitch user **jittzzu**)

```bash
# Use pre-configured notification scripts:
pnpm build:notify      # Build with sound notification
pnpm test:notify       # Test with sound notification
pnpm typecheck:notify  # Type check with sound notification
pnpm pr_ready:notify   # PR ready check with sound notification

# Or wrap any command:
./scripts/notify-on-complete.sh <any-command>
```

See `docs/TASK_COMPLETION_NOTIFICATIONS.md` for full details.

## Funny ideas for later
* X liked posts -> deletes post (self destruction)
* allotted likes per day
* code sharing being better than X

## What we are building for today

### prod
* ci
* realhumans.app setup
 * zephyr dev and prod envs

### profile page
* your posts you have made
* top 4
 * you must be following and being followed by your top 4
* follow this person button
 * unfollow
* relationship status?  what model are you using
 * is it complicated or committed?
* max 127 following

### the feed
* starting from your llast viewed post -> latest
  * once you are done, you are done
* make a post
* you dont see your own posts on the feed

### Posts
* what is the contents of a post?
 * text (256)
* like
* comment

### notifications feed (page)
* shows your latest notifications
* filters for later

### Admin
* search post:id, user:id, user:display_name 
* delete post, delete comment
* ban users

### User (DO)
* profile data -- Name/Image (from twitter)
* Following
 * user_id
 * timestamps
* Top 4
 * user_id
 * rank
 * timestamps
* user_posts
 * post_id
 * timestamp
* feed_posts
 * post_id
 * timestamp
* last_feed_time
* last_notification_time

### Post Data (DO)
* post_id
* user_id
* comments
 * user_id
 * text
 * timestamp
 * likes
* likes
* timestamp
