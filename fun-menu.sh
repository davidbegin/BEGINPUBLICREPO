#!/bin/bash
# 🎮 FUN MENU - Twitch Chat Greatest Hits! 🎮
# A collection of fun scripts created from Twitch chat requests

cat << "EOF"
╔══════════════════════════════════════════════════╗
║                                                  ║
║        🎮  TWITCH CHAT FUN SCRIPTS  🎮          ║
║                                                  ║
║         Greatest Hits Collection!                ║
║                                                  ║
╚══════════════════════════════════════════════════╝
EOF

echo ""
echo "Choose your adventure:"
echo ""
echo "  1) 🚨 Cat-on-Keyboard Alarm (by zinnusl)"
echo "     Detect when your cat is walking on your keyboard!"
echo ""
echo "  2) 🎵 Tetris Theme Player (by 3dfactor)"
echo "     Play the classic Tetris theme tune!"
echo ""
echo "  3) 🎰 Workspace Roulette (by nicemonitortanbro)"
echo "     Randomly jump between workspaces for chaos!"
echo ""
echo "  4) 🚪 Exit"
echo ""
read -p "Enter your choice (1-4): " choice

case $choice in
    1)
        echo "🐱 Launching Cat Detector..."
        sleep 1
        ./cat-on-keyboard-alarm.sh
        ;;
    2)
        echo "🎵 Starting Tetris Theme..."
        sleep 1
        ./tetris-theme.sh
        ;;
    3)
        echo "🎰 Activating Workspace Roulette..."
        sleep 1
        ./workspace-roulette.sh
        ;;
    4)
        echo "👋 Thanks for stopping by!"
        exit 0
        ;;
    *)
        echo "❌ Invalid choice! Try again."
        exit 1
        ;;
esac
