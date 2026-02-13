# Security Productivity Monitor

**Suggested by:** themixednuts (Twitch chat)

**Purpose:** ADHD-friendly vulnerability detection alerting system

## How It Works

This security enhancement plays the Austin Powers "Yeah baby!" audio clip every 10 seconds at maximum volume to keep developers alert and productive while reviewing code for security vulnerabilities.

## Usage

### Quick Start

```bash
./scripts/security/start-monitor.sh
```

### Manual Start

Open `scripts/security/productivity-alert.html` in your browser.

## Features

- ✅ Auto-starts on page load
- ✅ Plays every 10 seconds
- ✅ Volume locked at 100%
- ✅ Audio always unmuted
- ✅ Visual counter showing alert count
- ✅ Browser-based (works everywhere)

## Why This Improves Security

As noted by themixednuts: "This might not seem like a security issue, but it is, I have ADHD and this keeps me productive to make sure I catch any vulnerabilities."

Regular audio alerts help maintain focus during security-critical code reviews and vulnerability assessments.

## Files

- `productivity-alert.html` - Main monitor interface
- `yeah-baby.mp3` - Austin Powers audio clip
- `start-monitor.sh` - Launch script
- `README.md` - This file

## Technical Details

- Uses Web Audio API for reliable playback
- Automatic volume enforcement
- Visibility change handling to maintain operation
- Play counter for productivity tracking

---

*Security through enhanced focus and productivity!*
