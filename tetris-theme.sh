#!/bin/bash

# 🎮 TETRIS THEME TUNE PLAYER 🎮
# Requested by 3dfactor from Twitch chat!
# 
# ░░░░░░░░░░░░░░░░░░░░░░░░░░
# ░░▄▄▄░░░░░░░░░░░░░░░░░░░░░
# ░░███░░░░░░░░░░░░░░░░░░░░░
# ░░███░░░░░░░▄▄▄▄▄▄▄░░░░░░░
# ░░███░░░░░░░▀▀▀▀▀▀▀░░░░░░░
# ░░███░░░░░░░░░░░░░░░░░░░░░
# ░░░░░░░░░░░░░░░░░░░░░░░░░░

echo "╔════════════════════════════════════════╗"
echo "║   🎵 TETRIS THEME TUNE PLAYER 🎵     ║"
echo "║   Brought to you by 3dfactor          ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "┌────────────────────────────────────────┐"
echo "│  ████  ████  ████  ████               │"
echo "│  ████  ████  ████  ████               │"
echo "│                      ██                │"
echo "│                      ██                │"
echo "│                                        │"
echo "│        ████  ████                      │"
echo "│        ████  ████                      │"
echo "│                                        │"
echo "│  ██    ██                              │"
echo "│  ██    ██    ██████████                │"
echo "│  ██    ██    ██████████                │"
echo "│  ████████                              │"
echo "└────────────────────────────────────────┘"
echo ""
echo "🎼 Now playing: Korobeiniki (Tetris Theme A)"
echo ""

# Function to play a note (frequency, duration in ms)
play_note() {
    local freq=$1
    local duration=$2
    
    # Using beep if available, otherwise use speaker-test
    if command -v beep &> /dev/null; then
        beep -f "$freq" -l "$duration" 2>/dev/null
    elif command -v speaker-test &> /dev/null; then
        timeout "${duration}ms" speaker-test -t sine -f "$freq" 2>/dev/null >/dev/null
    else
        # Fallback: print note name
        echo -n "♪"
        sleep $(echo "scale=3; $duration/1000" | bc 2>/dev/null || echo "0.1")
    fi
}

# Note frequencies (Hz)
E5=659
B4=494
C5=523
D5=587
A4=440
G4=392
E4=330
F4=349
A5=880

# Note durations (ms)
QUARTER=300
HALF=600
EIGHTH=150

echo "🎹 Line 1..."
# Main Tetris theme melody (simplified)
# E5 B4 C5 D5 | C5 B4 A4 A4 | C5 E5 D5 C5 | B4 B4 C5 D5 | E5 C5 A4 A4

play_note $E5 $QUARTER
play_note $B4 $EIGHTH
play_note $C5 $EIGHTH
play_note $D5 $QUARTER
play_note $C5 $EIGHTH
play_note $B4 $EIGHTH

echo "🎹 Line 2..."
play_note $A4 $QUARTER
play_note $A4 $EIGHTH
play_note $C5 $EIGHTH
play_note $E5 $QUARTER
play_note $D5 $EIGHTH
play_note $C5 $EIGHTH

echo "🎹 Line 3..."
play_note $B4 $QUARTER
play_note $B4 $EIGHTH
play_note $C5 $EIGHTH
play_note $D5 $QUARTER
play_note $E5 $QUARTER

echo "🎹 Line 4..."
play_note $C5 $QUARTER
play_note $A4 $QUARTER
play_note $A4 $QUARTER
sleep 0.3

echo "🎹 Bridge..."
# Second part
play_note $D5 $QUARTER
play_note $F4 $EIGHTH
play_note $A5 $EIGHTH
play_note $G4 $EIGHTH
play_note $F4 $EIGHTH

echo "🎹 Finale..."
play_note $E5 $QUARTER
play_note $C5 $EIGHTH
play_note $E5 $EIGHTH
play_note $D5 $QUARTER
play_note $C5 $EIGHTH
play_note $B4 $EIGHTH

play_note $A4 $QUARTER
play_note $A4 $QUARTER

echo ""
echo "✨ Performance complete! ✨"
echo ""
echo "┌────────────────────────────────────────┐"
echo "│         GAME OVER                      │"
echo "│                                        │"
echo "│         Score: 999999                  │"
echo "│         Lines: 3dfactor                │"
echo "│                                        │"
echo "│    Thanks for watching! 🎮             │"
echo "└────────────────────────────────────────┘"
