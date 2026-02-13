#!/bin/bash
# Task completion notification wrapper
# Usage: ./scripts/notify-on-complete.sh <command>
# Example: ./scripts/notify-on-complete.sh pnpm run build

set -e

# Run the command passed as arguments
"$@"

# Store exit code
EXIT_CODE=$?

# Play notification sound based on platform
if [ $EXIT_CODE -eq 0 ]; then
    # Success sound
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        afplay /System/Library/Sounds/Glass.aiff 2>/dev/null || echo -e "\a"
    elif command -v paplay &> /dev/null; then
        # Linux with PulseAudio
        paplay /usr/share/sounds/freedesktop/stereo/complete.oga 2>/dev/null || echo -e "\a"
    elif command -v aplay &> /dev/null; then
        # Linux with ALSA
        aplay /usr/share/sounds/freedesktop/stereo/complete.wav 2>/dev/null || echo -e "\a"
    else
        # Fallback to terminal bell
        echo -e "\a"
    fi
    echo "✅ Task completed successfully!"
else
    # Error sound
    if [[ "$OSTYPE" == "darwin"* ]]; then
        afplay /System/Library/Sounds/Basso.aiff 2>/dev/null || echo -e "\a\a"
    elif command -v paplay &> /dev/null; then
        paplay /usr/share/sounds/freedesktop/stereo/dialog-error.oga 2>/dev/null || echo -e "\a\a"
    else
        echo -e "\a\a"
    fi
    echo "❌ Task failed with exit code $EXIT_CODE"
fi

exit $EXIT_CODE
