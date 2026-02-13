# Task Completion Notifications 🔔

## Feature Request
User **jittzzu** from Twitch chat requested: "I keep forgetting to check the cli, setup a random ding noise everytime you complete a task"

## ✅ Implementation Complete

We've implemented a cross-platform task completion notification system that plays sounds when commands finish.

### Usage

#### Quick Start - Use Pre-Configured Scripts
```bash
# Build with notification
pnpm build:notify

# Test with notification  
pnpm test:notify

# Type check with notification
pnpm typecheck:notify

# PR ready check with notification
pnpm pr_ready:notify

# Deploy with notification
pnpm deploy:notify
```

#### Wrap Any Command
```bash
# Wrap any command with notifications
./scripts/notify-on-complete.sh <your-command>

# Examples:
./scripts/notify-on-complete.sh pnpm lint
./scripts/notify-on-complete.sh npm run build
./scripts/notify-on-complete.sh make test
```

### Features

- **Cross-Platform**: Works on macOS and Linux
- **Smart Sounds**: 
  - ✅ Success: Pleasant completion sound
  - ❌ Failure: Error sound (different from success)
- **Fallback**: Terminal bell (`\a`) if no audio system available
- **Exit Code Preservation**: Returns the original command's exit code
- **Visual Feedback**: Emoji status indicators (✅/❌)

### How It Works

The `scripts/notify-on-complete.sh` wrapper:

1. Runs your command
2. Captures the exit code
3. Plays appropriate sound:
   - **macOS**: Uses system sounds via `afplay`
   - **Linux**: Uses PulseAudio (`paplay`) or ALSA (`aplay`)
   - **Fallback**: Terminal bell character
4. Shows success/failure message
5. Returns original exit code

### Sound Files Used

| Platform | Success Sound | Error Sound |
|----------|---------------|-------------|
| macOS | `/System/Library/Sounds/Glass.aiff` | `/System/Library/Sounds/Basso.aiff` |
| Linux (PulseAudio) | `/usr/share/sounds/freedesktop/stereo/complete.oga` | `/usr/share/sounds/freedesktop/stereo/dialog-error.oga` |
| Linux (ALSA) | `/usr/share/sounds/freedesktop/stereo/complete.wav` | Terminal bell |
| Fallback | Terminal bell (`\a`) | Double terminal bell (`\a\a`) |

### Adding to Your Own Scripts

Add notification wrapper to any package.json script:

```json
{
  "scripts": {
    "my-task": "some-command",
    "my-task:notify": "bash scripts/notify-on-complete.sh pnpm my-task"
  }
}
```

Or use directly in shell scripts:

```bash
#!/bin/bash
source ./scripts/notify-on-complete.sh

# Your script logic here
pnpm build
pnpm test

# Notification will play when script completes
```

### Troubleshooting

**No sound playing?**
- Check volume settings
- Verify sound files exist (paths listed above)
- Try running manually: `afplay /System/Library/Sounds/Glass.aiff` (macOS)
- Script falls back to terminal bell if sound files missing

**Permission denied?**
```bash
chmod +x scripts/notify-on-complete.sh
```

**Want different sounds?**
Edit `scripts/notify-on-complete.sh` and change the sound file paths to your preferred audio files.

## Future Enhancements

- [ ] Custom sound file configuration via environment variables
- [ ] Desktop notification integration (notify-send, osascript)
- [ ] Configurable sound volume
- [ ] Random sound selection from a pool
- [ ] Integration with CI/CD completion notifications

## Credits
Feature suggested by Twitch user **jittzzu** - helping developers stay aware of task completions! 🎉
