# 🐱 Cat-on-Keyboard Detector 🚨

**A totally serious security tool for detecting unauthorized feline keyboard access.**

Created for Twitch chat user **zinnusl** - because sometimes you need to know when your cat is on the keyboard again!

## What Does This Do?

This script monitors keyboard input and triggers an **EPIC SIREN ALARM** when it detects rapid keypresses - the telltale sign of a cat walking across your keyboard!

## Features

- 🎵 **Custom siren sound** generated with ffmpeg (classic WOOP WOOP effect)
- 📊 **Real-time cat-o-meter** showing suspicious activity levels
- 🐾 **Smart detection** - triggers on rapid keypresses (5 keys in 2 seconds)
- 🎨 **ASCII art cat** because every good tool needs ASCII art
- 🚨 **Triple alarm sound** to really get your attention

## Usage

```bash
./cat-on-keyboard-alarm.sh
```

Then just wait for your cat to inevitably walk across your keyboard. Or test it yourself by mashing keys!

Press `Ctrl+C` to stop monitoring (and clean up the temporary siren file).

## Requirements

- `ffmpeg` - for generating the siren sound
- `paplay` (PulseAudio) - for playing the alarm
- A cat with keyboard-walking tendencies (optional but recommended)

## How It Works

1. **Siren Generation**: Uses ffmpeg to create a WAV file with alternating 800Hz and 1000Hz tones
2. **Keyboard Monitoring**: Reads keyboard input in non-blocking mode
3. **Pattern Detection**: Counts keypresses within a 2-second sliding window
4. **Alarm Trigger**: When 5+ keys are detected rapidly, sounds the alarm 3 times!

## Customization

Edit these variables in the script to adjust sensitivity:

```bash
DETECTION_THRESHOLD=5  # Number of keys to trigger alarm
KEY_WINDOW=2           # Time window in seconds
```

If your cat is a light stepper, decrease `DETECTION_THRESHOLD`. If your cat is more of a jumper, you might want to increase it!

## Example Output

```
    /\_/\  
   ( o.o ) < MEOW! I'M ON YOUR KEYBOARD!
    > ^ <
   /|   |\
  (_|   |_)

🚨 CAT KEYBOARD DETECTOR ACTIVATED 🚨
Monitoring for suspicious paw activity...

[SETUP] Generating ultra-annoying siren sound with ffmpeg...
[READY] Siren locked and loaded! 🔊
[INFO] Detection threshold: 5 keys in 2 seconds

[MONITORING] Watching for cat paws... 👀
[ACTIVITY] Cat-o-meter: ███ (3/5)    

╔════════════════════════════════════╗
║  🚨 ALERT! CAT DETECTED! 🚨      ║
║  Multiple paw presses detected!   ║
╚════════════════════════════════════╝

[ACTION] Go rescue your keyboard from the feline overlord! 🐾
```

## Fun Fact

Cats walk on keyboards because they're secretly trying to contribute to your codebase. This tool helps you catch their commits before they push to production.

---

*Part of the Real Humans App fun utilities collection!* 🎮
*Requested by: zinnusl from Twitch chat*
