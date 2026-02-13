#!/bin/bash
# Terminal Party Mode! 🎉
# Requested by dark_cabin from Twitch chat
# Makes your terminal more playful and fun!

# Color themes for the terminal background
declare -A THEMES=(
    ["white"]="#FFFFFF"
    ["party"]="#FF69B4"
    ["ocean"]="#006994"
    ["forest"]="#2D5016"
    ["sunset"]="#FF6B35"
    ["lavender"]="#B19CD9"
    ["mint"]="#98D8C8"
    ["peach"]="#FFCBA4"
    ["midnight"]="#191970"
    ["hacker"]="#0D0208"
)

# ASCII art for fun
show_banner() {
    cat << "EOF"
    ╔═══════════════════════════════════════╗
    ║   🎉 TERMINAL PARTY MODE 🎉          ║
    ║   Making your terminal fabulous!      ║
    ╚═══════════════════════════════════════╝
EOF
}

# Show available themes
show_themes() {
    echo ""
    echo "Available themes:"
    echo "  white     - Clean white background"
    echo "  party     - Hot pink party mode! 💖"
    echo "  ocean     - Deep blue ocean vibes 🌊"
    echo "  forest    - Calm forest green 🌲"
    echo "  sunset    - Orange sunset glow 🌅"
    echo "  lavender  - Soft purple dreams 💜"
    echo "  mint      - Fresh mint breeze 🍃"
    echo "  peach     - Peachy keen 🍑"
    echo "  midnight  - Midnight blue mystery 🌙"
    echo "  hacker    - Dark hacker mode 👾"
    echo ""
}

# Apply theme
apply_theme() {
    local theme=$1
    local color=${THEMES[$theme]}
    
    if [ -z "$color" ]; then
        echo "❌ Unknown theme: $theme"
        show_themes
        exit 1
    fi
    
    # Change terminal background color
    printf '\033]11;%s\007' "$color"
    
    # Fun message
    case $theme in
        "white")
            echo "✨ Terminal is now pristine white!"
            ;;
        "party")
            echo "💖 PARTY MODE ACTIVATED! 💖"
            echo "🎊 Let's get this party started! 🎊"
            ;;
        "ocean")
            echo "🌊 Diving into ocean vibes... 🌊"
            ;;
        "forest")
            echo "🌲 Welcome to the forest! 🌲"
            ;;
        "sunset")
            echo "🌅 Watching the sunset... 🌅"
            ;;
        "lavender")
            echo "💜 Lavender dreams activated! 💜"
            ;;
        "mint")
            echo "🍃 Fresh as mint! 🍃"
            ;;
        "peach")
            echo "🍑 Peachy keen! 🍑"
            ;;
        "midnight")
            echo "🌙 Midnight mystery mode! 🌙"
            ;;
        "hacker")
            echo "👾 HACKER MODE ENGAGED 👾"
            echo "💻 The matrix has you... 💻"
            ;;
    esac
}

# Random theme
random_theme() {
    local themes=("${!THEMES[@]}")
    local random_index=$((RANDOM % ${#themes[@]}))
    local random_theme=${themes[$random_index]}
    echo "🎲 Rolling the dice... picked '$random_theme'!"
    apply_theme "$random_theme"
}

# Reset to default
reset_theme() {
    # Reset to default terminal background
    printf '\033]111\007'
    echo "🔄 Terminal reset to default!"
}

# Main
main() {
    show_banner
    
    if [ $# -eq 0 ]; then
        show_themes
        echo "Usage: $0 [theme|random|reset]"
        echo ""
        echo "Examples:"
        echo "  $0 party    # Activate party mode!"
        echo "  $0 random   # Surprise me!"
        echo "  $0 reset    # Back to normal"
        exit 0
    fi
    
    case $1 in
        "random")
            random_theme
            ;;
        "reset")
            reset_theme
            ;;
        *)
            apply_theme "$1"
            ;;
    esac
}

main "$@"
