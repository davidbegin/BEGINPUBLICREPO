#!/bin/bash

# 🎭 TERMINAL NARRATOR 🎭
# Your friendly accessibility companion that reads EVERYTHING!
# Requested by: 3dfactor from Twitch chat

set -euo pipefail

# Colors for dramatic effect
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# ASCII Art Banner
echo -e "${CYAN}"
cat << "EOF"
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         🔊 TERMINAL NARRATOR v1.0 🔊                      ║
║                                                            ║
║      "I SHALL READ EVERYTHING YOU SEE, DEAR HUMAN!"       ║
║                                                            ║
║             Accessibility Level: MAXIMUM                   ║
║             Drama Level: THEATRICAL                        ║
║             Fun Level: OVER 9000                           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# Narrator's introduction
echo ""
echo -e "${BOLD}${MAGENTA}🎤 NARRATOR:${NC} ${GREEN}*clears throat dramatically*${NC}"
echo ""
echo -e "${YELLOW}Greetings, esteemed viewer! I am your Terminal Narrator,"
echo -e "and I shall describe EVERYTHING happening in this terminal"
echo -e "with the enthusiasm of a sports commentator and the eloquence"
echo -e "of a Shakespearean actor!${NC}"
echo ""
sleep 2

# Function to narrate a command
narrate_command() {
    local cmd="$1"
    echo -e "\n${BOLD}${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BOLD}${MAGENTA}🎤 NARRATOR:${NC} ${CYAN}Behold! A command approaches!${NC}"
    echo -e "${BOLD}${YELLOW}   >>> ${cmd}${NC}"
    echo -e "${BOLD}${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

# Dramatic commentary based on command type
provide_commentary() {
    local cmd="$1"
    
    case "$cmd" in
        git*)
            echo -e "${MAGENTA}💬 Commentary: Ah yes, the mystical art of Git! Version control,"
            echo -e "   where we track every change like a digital archaeologist!${NC}"
            ;;
        pnpm*|npm*|yarn*)
            echo -e "${MAGENTA}💬 Commentary: Package management! The dance of dependencies!"
            echo -e "   Will it install? Will it conflict? The suspense is KILLING ME!${NC}"
            ;;
        build*|*build*)
            echo -e "${MAGENTA}💬 Commentary: BUILD TIME, FOLKS! Watch as raw code transforms"
            echo -e "   into glorious executable form! It's like baking, but nerdier!${NC}"
            ;;
        test*|*test*)
            echo -e "${MAGENTA}💬 Commentary: TESTING! The moment of truth! Will the code"
            echo -e "   pass its trials? Or will bugs emerge from the shadows?!${NC}"
            ;;
        ls|dir)
            echo -e "${MAGENTA}💬 Commentary: Listing files! Let's see what treasures"
            echo -e "   hide in this directory! Perhaps secrets? Perhaps glory?${NC}"
            ;;
        cd*)
            echo -e "${MAGENTA}💬 Commentary: CHANGING DIRECTORIES! We journey through"
            echo -e "   the filesystem like explorers in a digital jungle!${NC}"
            ;;
        rm*)
            echo -e "${MAGENTA}💬 Commentary: DELETION! *GASP* Something shall be removed!"
            echo -e "   Gone forever into the void! Say your goodbyes!${NC}"
            ;;
        *)
            echo -e "${MAGENTA}💬 Commentary: What mysterious command is this? Only time"
            echo -e "   will reveal its true purpose! The plot thickens!${NC}"
            ;;
    esac
    echo ""
}

# Main demo - narrate some sample commands
echo -e "${GREEN}Let me demonstrate by narrating your current environment!${NC}\n"
sleep 1

# Narrate pwd
narrate_command "pwd"
provide_commentary "pwd"
echo -e "${CYAN}📍 Current Location:${NC}"
pwd
echo ""
sleep 2

# Narrate ls
narrate_command "ls -la"
provide_commentary "ls"
echo -e "${CYAN}📂 Behold, the contents of this directory in all their glory:${NC}"
ls -la | head -15
if [ $(ls -la | wc -l) -gt 15 ]; then
    echo -e "${YELLOW}... and many more files, too numerous to mention!${NC}"
fi
echo ""
sleep 2

# Narrate git status
if [ -d .git ]; then
    narrate_command "git status"
    provide_commentary "git"
    echo -e "${CYAN}📊 The state of our Git repository:${NC}"
    git status -s | head -10
    echo ""
fi
sleep 2

# Final flourish
echo -e "${BOLD}${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BOLD}${MAGENTA}🎤 NARRATOR:${NC} ${GREEN}And thus concludes our dramatic reading!${NC}"
echo ""
echo -e "${YELLOW}Remember, dear viewer: Every command tells a story,"
echo -e "every output reveals a truth, and every error..."
echo -e "*dramatic pause*"
echo -e "...is just an opportunity for character development!${NC}"
echo ""
echo -e "${CYAN}To use this narrator for ANY command, simply run:${NC}"
echo -e "${BOLD}  ./scripts/terminal-narrator.sh${NC}"
echo ""
echo -e "${GREEN}May your terminal always be this entertaining!${NC}"
echo ""
echo -e "${BOLD}${MAGENTA}🎭 *takes a bow* 🎭${NC}"
echo ""
echo -e "${BOLD}${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# Easter egg: Add a fun alias suggestion
echo -e "${CYAN}💡 Pro tip: Add this to your ~/.bashrc for maximum accessibility:${NC}"
echo -e "${YELLOW}   alias narrate='${PWD}/scripts/terminal-narrator.sh'${NC}"
echo ""
