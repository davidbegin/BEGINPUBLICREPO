#!/bin/bash
# 🐱 CAT ON KEYBOARD DETECTOR 🚨
# For zinnusl - Because cats love keyboards more than we do!
#
# This script monitors keyboard activity and sounds an alarm
# when rapid keypresses are detected (aka: cat walking on keyboard)
#
# Usage: ./cat-on-keyboard-alarm.sh
# Press Ctrl+C to stop the madness

set -e

# ASCII Art Cat (because why not?)
cat << "EOF"
    /\_/\  
   ( o.o ) < MEOW! I'M ON YOUR KEYBOARD!
    > ^ <
   /|   |\
  (_|   |_)

🚨 CAT KEYBOARD DETECTOR ACTIVATED 🚨
Monitoring for suspicious paw activity...

EOF

# Colors for fun output
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

SIREN_FILE="/tmp/cat_alarm_siren.wav"
DETECTION_THRESHOLD=5  # Number of key presses in short time = CAT DETECTED!
KEY_WINDOW=2           # Time window in seconds

echo -e "${BLUE}[SETUP]${NC} Generating ultra-annoying siren sound with ffmpeg..."

# Generate a classic siren sound using ffmpeg
# Two alternating tones (800Hz and 1000Hz) for that classic "WOOP WOOP" effect
ffmpeg -f lavfi -i "sine=frequency=800:duration=0.3" -f lavfi -i "sine=frequency=1000:duration=0.3" \
    -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1[outa];[outa]volume=0.8" \
    -y "$SIREN_FILE" 2>/dev/null

echo -e "${GREEN}[READY]${NC} Siren locked and loaded! 🔊"
echo -e "${YELLOW}[INFO]${NC} Detection threshold: ${DETECTION_THRESHOLD} keys in ${KEY_WINDOW} seconds"
echo ""
echo -e "${BLUE}Press any key repeatedly to test...${NC}"
echo -e "${YELLOW}(Or let your cat walk across the keyboard naturally)${NC}"
echo ""

# Counter for key presses
key_count=0
last_reset=$(date +%s)

# Cleanup function
cleanup() {
    echo -e "\n${GREEN}[CLEANUP]${NC} Removing siren file..."
    rm -f "$SIREN_FILE"
    echo -e "${BLUE}Stay vigilant! Cats are always plotting... 🐱${NC}"
    exit 0
}

trap cleanup EXIT INT TERM

# Monitor stdin for keypresses
# In non-blocking mode, read character by character
stty -echo -icanon time 0 min 0

echo -e "${GREEN}[MONITORING]${NC} Watching for cat paws... 👀"

while true; do
    # Read a single character (non-blocking)
    char=""
    read -r -n1 char
    
    if [ -n "$char" ]; then
        current_time=$(date +%s)
        time_diff=$((current_time - last_reset))
        
        # Increment counter
        ((key_count++))
        
        # Show activity indicator (fun meter!)
        meter=""
        for ((i=0; i<key_count; i++)); do
            meter="${meter}█"
        done
        echo -ne "\r${YELLOW}[ACTIVITY]${NC} Cat-o-meter: ${meter} (${key_count}/${DETECTION_THRESHOLD})    "
        
        # Reset counter if window expired
        if [ $time_diff -gt $KEY_WINDOW ]; then
            key_count=1
            last_reset=$current_time
        fi
        
        # CAT DETECTED!
        if [ $key_count -ge $DETECTION_THRESHOLD ]; then
            echo -e "\n"
            echo -e "${RED}╔════════════════════════════════════╗${NC}"
            echo -e "${RED}║  🚨 ALERT! CAT DETECTED! 🚨      ║${NC}"
            echo -e "${RED}║  Multiple paw presses detected!   ║${NC}"
            echo -e "${RED}╚════════════════════════════════════╝${NC}"
            
            # SOUND THE ALARM!
            for i in {1..3}; do
                paplay "$SIREN_FILE" 2>/dev/null &
                sleep 0.35
            done
            
            echo -e "${YELLOW}[ACTION]${NC} Go rescue your keyboard from the feline overlord! 🐾"
            echo ""
            
            # Leave evidence file for posterity
            timestamp=$(date "+%Y-%m-%d %H:%M:%S")
            echo "🐱 CAT DETECTED at $timestamp" >> .cat-was-here.txt
            echo -e "${BLUE}[EVIDENCE]${NC} Logged incident to .cat-was-here.txt"
            
            # Reset counter
            key_count=0
            last_reset=$(date +%s)
            
            # Give user a moment before continuing
            sleep 2
            echo -e "${GREEN}[MONITORING]${NC} Resuming watch..."
        fi
    fi
    
    # Small sleep to prevent CPU hogging
    sleep 0.1
done
