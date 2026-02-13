#!/bin/bash

# 🎓 The Ultimate Bash Manual™
# Installation Status: ✅ INSTALLED
# Requested by: composedd from Twitch chat
# License: Do Whatever You Want Public License (DWYWWPL)

set -e

# ASCII Art Header
show_header() {
  cat << "EOF"
╔══════════════════════════════════════════════════════════════════╗
║                                                                  ║
║   ██████╗  █████╗ ███████╗██╗  ██╗    ███╗   ███╗ █████╗ ███╗  ║
║   ██╔══██╗██╔══██╗██╔════╝██║  ██║    ████╗ ████║██╔══██╗████║  ║
║   ██████╔╝███████║███████╗███████║    ██╔████╔██║███████║██╔██║ ║
║   ██╔══██╗██╔══██║╚════██║██╔══██║    ██║╚██╔╝██║██╔══██║██║╚██╗║
║   ██████╔╝██║  ██║███████║██║  ██║    ██║ ╚═╝ ██║██║  ██║██║ ╚█║
║   ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝    ╚═╝     ╚═╝╚═╝  ╚═╝╚═╝  ╚╝
║                                                                  ║
║          The Unofficial, Unsanctioned, Unauthorized             ║
║              Guide to Bash You Didn't Ask For                   ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝

EOF
}

# The Manual Content
show_manual() {
  cat << "EOF"

📖 BASH MANUAL - Chapter 1: Getting Started (and Never Finishing)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 ESSENTIAL COMMANDS:

  man man           - Yes, this is real. Read the manual about manuals.
                      It's manuals all the way down.

  cd -              - Go back to where you were. Like time travel, but sadder.

  !$                - The last argument. Because typing is hard.
  
  !!                - Run the last command again. Great for when you forgot sudo.
  
  sudo !!           - The command you should have run the first time.

  ctrl+r            - Search command history. Your memory is a lie anyway.

  ctrl+l            - Clear screen. Hide your shame from coworkers.

  ctrl+c            - PANICPANICPANIC (also: interrupt)

  ctrl+z            - Put job in background. Like sweeping problems under rug.

  fg                - "Fine, I'll deal with it now" (foreground)

  jobs              - See what you've been avoiding.


💡 PRO TIPS (from people who should know better):

  • Always backup before rm -rf. Or don't. We're not your parents.
  
  • chmod 777 fixes permissions. Also your security. And your job.
  
  • There are only two hard things in bash:
    1. Quoting
    2. Escaping
    3. Counting
  
  • If it works in bash, it probably won't work in sh.
    If it works in zsh, it definitely won't work in bash.
  
  • The difference between ' and " and ` will haunt your dreams.
  
  • Every bash script starts with "this will just be a quick script"
    and ends with 500 lines and existential dread.


🚨 COMMON MISTAKES:

  [ $x = "foo" ]    ❌ Will explode if $x is empty
  [ "$x" = "foo" ]  ✅ Quotes save lives

  for i in $(ls)    ❌ No no no no no
  for i in *        ✅ Yes yes yes yes yes

  cat file | grep   ❌ Useless use of cat (uuoc)
  grep '' file      ✅ grep can read files directly. Who knew?


🎓 ADVANCED TECHNIQUES:

  • Set -e at the top means "fail fast, fail hard"
  • Set -x means "show me everything" (for debugging)
  • Set -euxo pipefail means you read it on Stack Overflow
  
  • Heredocs (<<EOF) are great for multi-line strings
    and making your code look like modern art
  
  • ${variable:-default} gives you a default value
  • ${variable:=default} gives you a default AND sets it
  • ${variable:?error} yells at you if it's empty
  • ${variable#pattern} is... honestly we forget too
  

📚 PHILOSOPHICAL TRUTHS:

  • bash is not a programming language, it's a lifestyle choice
  
  • "It works on my machine" - Ancient Bash Proverb
  
  • Regular expressions: Write once, debug forever
  
  • Bash doesn't have bugs, only "undocumented features"
  
  • There are 14 competing standards. We should create one universal standard!
    (Now there are 15 competing standards)
  
  • The real treasure was the pipelines we made along the way


🎪 PARTY TRICKS:

  :(){ :|:& };:     - Fork bomb. Don't actually run this. Seriously.
                      We included it because we're chaotic neutral.

  sl                - Install this. Run ls wrong. Enjoy the train.

  cowsay            - Make a cow say things. Critical for production.

  fortune | cowsay  - Professional development workflow.

  yes               - Infinite yes. The answer to "Should I learn bash?"


📜 READING THIS MANUAL:

  BOLD              Things you should type (but probably won't)
  underline         Things you should remember (but won't)
  italic            Things that matter (they don't)


🆘 GETTING HELP:

  1. man <command>           (read the manual)
  2. <command> --help        (please just help me)
  3. Stack Overflow          (copy pasta)
  4. Works on my machine     (give up)
  5. Rewrite it in Rust      (final form)


⚠️  WARRANTY:

  This manual is provided "as is" without warranty of any kind.
  If following this manual breaks something, that's on you.
  If it fixes something, we take full credit.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

                    Press any key to exit manual
            (just kidding, we're bash, we don't wait for input)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EOF
}

# The Easter Egg Function
random_tip() {
  tips=(
    "🎲 Random Tip: The best time to learn bash was 20 years ago. The second best time is never."
    "🎲 Random Tip: rm -rf / is just 'rm' with commitment issues."
    "🎲 Random Tip: If you don't know what a command does, run it in production to find out!"
    "🎲 Random Tip: sudo make me a sandwich. It actually works with the right script."
    "🎲 Random Tip: There's a difference between /dev/null and /dev/zero. Both are black holes."
    "🎲 Random Tip: exit code 0 means success. Everything else means 'good luck debugging'."
    "🎲 Random Tip: Bash arrays start at 0. Unless they start at 1. Check the docs. No, the other docs."
    "🎲 Random Tip: The cloud is just someone else's bash scripts failing."
  )
  
  echo ""
  echo "${tips[$RANDOM % ${#tips[@]}]}"
  echo ""
}

# Main execution
main() {
  clear
  show_header
  show_manual
  random_tip
  
  echo "✨ Bash Manual successfully consulted!"
  echo "📖 Installation requested by: composedd"
  echo ""
  echo "🎓 Remember: RTFM (Read The Fun Manual)"
  echo ""
}

# Run it!
main
