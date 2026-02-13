#!/bin/bash

# 🎰 WORKSPACE ROULETTE 🎰
# Requested by the legendary nicemonitortanbro from Twitch chat
# Press Ctrl+C to stop the madness!

echo "🎲 WORKSPACE ROULETTE ACTIVATED 🎲"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Buckle up, we're about to visit random workspaces!"
echo "Press Ctrl+C when you've had enough chaos..."
echo ""

# Fun messages to display
messages=(
    "🎪 Wheee! Workspace hopping!"
    "🎢 Round and round we go!"
    "🎯 Where will we land next?"
    "🎰 Feeling lucky?"
    "🎨 Workspace roulette in action!"
    "🚀 Zoom zoom zoom!"
    "✨ Magic workspace teleportation!"
    "🎭 The show must go on!"
    "🎪 Step right up!"
    "🌟 Another one!"
)

counter=0

# Trap Ctrl+C for a graceful exit
trap 'echo ""; echo "🎉 Thanks for playing! Total jumps: $counter 🎉"; exit 0' INT

while true; do
    workspace=$((RANDOM % 5 + 1))
    counter=$((counter + 1))
    
    # Pick a random message
    msg_index=$((RANDOM % ${#messages[@]}))
    message="${messages[$msg_index]}"
    
    echo "[$counter] $message → Workspace $workspace"
    
    hyprctl dispatch workspace "$workspace"
    
    sleep 0.5
done
