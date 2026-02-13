#!/bin/bash

# 🎨 axeeeea's Fancy LS Enhancer! 🎨
# Because regular ls is too boring!

echo "╔══════════════════════════════════════════════════════════╗"
echo "║  🌟 axeeeea's SUPER ENHANCED LS -LA COMMAND 🌟         ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""
echo "✨ Listing files with EXTRA PIZZAZZ! ✨"
echo ""

# Run the actual ls -la command
ls -la

echo ""
echo "📊 File Statistics (brought to you by axeeeea):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 Total directories: $(ls -la | grep ^d | wc -l)"
echo "📄 Total files: $(ls -la | grep ^- | wc -l)"
echo "🔗 Total symlinks: $(ls -la | grep ^l | wc -l)"
echo "🎯 Executable files: $(ls -la | grep ^-..x | wc -l)"
echo ""
echo "💡 Fun fact: This repo has been blessed by axeeeea!"
echo ""
echo "   ▄▀▄     ▄▀▄"
echo "  ▄█░░▀▀▀▀▀░░█▄"
echo "  █░░░░░░░░░░░█"
echo "  █░░axeeeea░░█    <- That's you!"
echo "  ▀▄░░░░░░░░▄▀"
echo "    ▀▀▀▀▀▀▀▀▀"
echo ""
echo "✅ Directory listing complete! Have a great day! 🚀"
