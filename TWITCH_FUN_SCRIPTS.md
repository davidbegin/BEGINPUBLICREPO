# 🎮 Twitch Chat Fun Scripts Collection

A curated collection of fun, creative scripts requested by the amazing Twitch chat community!

## 📜 Available Scripts

### 🚨 Cat-on-Keyboard Alarm
**Requested by:** zinnusl  
**File:** `cat-on-keyboard-alarm.sh`  
**What it does:** Monitors keyboard input and sounds an epic siren alarm when rapid keypresses are detected (aka: cat walking on keyboard)

**Features:**
- Custom siren sound generated with ffmpeg
- Real-time "cat-o-meter" showing activity
- ASCII art because why not
- Adjustable sensitivity thresholds

**Usage:**
```bash
./cat-on-keyboard-alarm.sh
```

See `CAT_DETECTOR_README.md` for full documentation!

---

### 🎵 Tetris Theme Player
**Requested by:** 3dfactor  
**File:** `tetris-theme.sh`  
**What it does:** Plays the classic Tetris theme tune with beautiful ASCII art!

**Usage:**
```bash
./tetris-theme.sh
```

---

### 🎰 Workspace Roulette
**Requested by:** nicemonitortanbro  
**File:** `workspace-roulette.sh`  
**What it does:** Randomly jumps between workspaces for maximum chaos!

**Usage:**
```bash
./workspace-roulette.sh
```
Press Ctrl+C when you've had enough!

---

### 📂 axeeeea's LS Enhancer
**Requested by:** axeeeea  
**File:** `axeeeea-ls-enhancer.sh`  
**What it does:** Takes the boring `ls -la` command and adds PIZZAZZ! Statistics! ASCII art! Everything a directory listing deserves!

**Features:**
- Enhanced ls output with fancy borders
- File statistics (directories, files, symlinks, executables)
- Custom ASCII art featuring axeeeea
- Makes you feel good about listing files

**Usage:**
```bash
./axeeeea-ls-enhancer.sh
```

---

### 🔥 WiFi Deauth Tester 9000
**Requested by:** karmaistakenalready  
**File:** `wifi-deauth-tester.sh`  
**What it does:** Educational WiFi security testing tool that sends deauthentication packets to YOUR OWN router for testing network resilience.

**Features:**
- Epic ASCII art banner (naturally)
- Root privilege checking
- BSSID format validation
- Sends 100 deauth packets to broadcast address
- Comprehensive error handling with helpful messages
- Sarcastic comments because security can be fun
- Educational warnings (please only test YOUR network!)

**Usage:**
```bash
# First, put your wireless card in monitor mode:
sudo airmon-ng start wlan0

# Then run the deauth test against YOUR router:
sudo ./wifi-deauth-tester.sh AA:BB:CC:DD:EE:FF
```

**Requirements:**
- Arch Linux (or any distro with aircrack-ng)
- aircrack-ng suite (`sudo pacman -S aircrack-ng`)
- Wireless adapter that supports monitor mode
- Root privileges
- YOUR OWN NETWORK ONLY (seriously!)

**⚠️ Legal Notice:** This is for educational purposes and testing your own network only. Unauthorized deauthentication attacks are illegal in most jurisdictions. Don't be that person!

---

## 🎯 Fun Menu (New!)

Don't want to remember all the script names? Use the fun menu!

```bash
./fun-menu.sh
```

This interactive menu lets you choose which fun script to run.

## 🎨 Easter Eggs

- Check out `.cat-was-here.txt` for some feline wisdom
- Look for cat-related comments in the codebase (hint: homepage_customizer)
- axeeeea left a secret message in "The Number" app! 👾

## 🤝 Contributing Fun

Got a fun idea from Twitch chat? Here's how we roll:

1. Keep it harmless and silly
2. Add ASCII art (bonus points!)
3. Include the requester's name
4. Make sure it doesn't break anything
5. Have fun with it!

## 📦 Requirements

Most scripts need basic Unix tools:
- `bash` - for running the scripts
- `ffmpeg` - for the cat alarm siren
- `paplay` - for audio playback (PulseAudio)
- `hyprctl` - for workspace roulette (Hyprland)

## 🎭 Hall of Fame

Thanks to these Twitch chat legends for their creative requests:
- **zinnusl** - Cat keyboard detection genius
- **3dfactor** - Tetris theme maestro
- **nicemonitortanbro** - Workspace chaos coordinator
- **axeeeea** - Directory listing enhancement specialist
- **karmaistakenalready** - Network security education enthusiast (karma is taken, but this hall of fame spot wasn't!)

## 🐱 Did You Know?

Cats are 73% more likely to walk on keyboards when you're in the middle of debugging production issues. This is a scientific fact. Probably.

---

*Keep being awesome, Twitch chat! 🎮*
