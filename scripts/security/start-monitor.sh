#!/bin/bash

# Security Productivity Monitor Launcher
# Suggested by: themixednuts
# Purpose: ADHD-friendly vulnerability detection alerting

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HTML_FILE="$SCRIPT_DIR/productivity-alert.html"

echo "🔒 Starting Security Productivity Monitor..."
echo "Suggested by: themixednuts"
echo "Purpose: Keep you alert for catching vulnerabilities"
echo ""

# Check if audio file exists
if [ ! -f "$SCRIPT_DIR/yeah-baby.mp3" ]; then
    echo "⚠️  Audio file not found. Downloading..."
    curl -L "https://www.myinstants.com/media/sounds/yeah-baby.mp3" -o "$SCRIPT_DIR/yeah-baby.mp3"
fi

# Try different methods to open the HTML file with audio support
if command -v xdg-open &> /dev/null; then
    echo "Opening with default browser..."
    xdg-open "$HTML_FILE" &
elif command -v open &> /dev/null; then
    echo "Opening with default browser (macOS)..."
    open "$HTML_FILE" &
elif command -v google-chrome &> /dev/null; then
    echo "Opening with Chrome..."
    google-chrome --new-window "$HTML_FILE" &
elif command -v firefox &> /dev/null; then
    echo "Opening with Firefox..."
    firefox "$HTML_FILE" &
else
    echo "📋 Please open this file in your browser:"
    echo "   file://$HTML_FILE"
fi

echo ""
echo "✅ Security Productivity Monitor launched!"
echo "   Audio will play every 10 seconds at 100% volume"
echo "   This keeps you alert and productive for security work!"
