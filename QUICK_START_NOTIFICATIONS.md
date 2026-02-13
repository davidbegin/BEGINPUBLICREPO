# Quick Start: Task Completion Notifications 🔔

Get audio alerts when your tasks complete! Never miss a build finishing again.

## Instant Usage

```bash
# Test it immediately
./scripts/test-notifications.sh

# Or wrap any command
./scripts/notify-on-complete.sh echo "Hello, notifications!"
```

## Common Tasks with Notifications

```bash
pnpm build:notify       # Build with notification ✅
pnpm test:notify        # Test with notification ✅
pnpm typecheck:notify   # Type check with notification ✅
pnpm pr_ready:notify    # PR ready check with notification ✅
pnpm deploy:notify      # Deploy with notification ✅
```

## How It Works

1. Run a command with the notification wrapper
2. When it finishes:
   - ✅ Success → Pleasant sound plays
   - ❌ Error → Different error sound plays
3. Continue working while tasks run in background!

## Platform Support

- ✅ **macOS**: Uses built-in system sounds
- ✅ **Linux**: Uses PulseAudio or ALSA
- ✅ **Fallback**: Terminal bell (always works)

## Troubleshooting

**No sound?**
```bash
# Test your audio manually:
# macOS:
afplay /System/Library/Sounds/Glass.aiff

# Linux:
paplay /usr/share/sounds/freedesktop/stereo/complete.oga
```

**Still no sound?**
- Check volume isn't muted
- The script uses terminal bell as fallback (check terminal settings)

## Credits

Feature requested by **jittzzu** from Twitch chat!

## More Info

Full documentation: `docs/TASK_COMPLETION_NOTIFICATIONS.md`
