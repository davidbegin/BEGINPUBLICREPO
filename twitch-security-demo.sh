#!/bin/bash
# 🎭 TWITCH CHAT SECURITY DEMO by jittzzu 🎭
# ⚠️  FOR EDUCATIONAL PURPOSES ONLY - DO NOT RUN ON PRODUCTION SYSTEMS ⚠️
# This demonstrates why you should NEVER allow passwordless sudo or disable SSH password auth carelessly!

echo "
╔══════════════════════════════════════════════════════════════╗
║  🔥 DANGER ZONE: TWITCH SECURITY DEMO 🔥                     ║
║  Requested by: jittzzu                                        ║
║  ⚠️  THIS IS A DESTRUCTIVE DEMO - EDUCATIONAL USE ONLY ⚠️     ║
╚══════════════════════════════════════════════════════════════╝
"

# The infamous one-liner that does terrible things:
echo "🎪 THE ONE-LINER OF DOOM:"
echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
cat << 'ONELINER'
echo "username ALL=(ALL) NOPASSWD: ALL" | sudo tee -a /etc/sudoers && sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config && sudo systemctl restart sshd && echo "⚠️  WARNING: You just gave 'username' passwordless sudo AND disabled SSH password auth! Hope you have SSH keys set up! 🔥"
ONELINER
echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

echo ""
echo "📝 WHAT THIS DOES (step by step):"
echo "  1. 👤 Adds 'username ALL=(ALL) NOPASSWD: ALL' to /etc/sudoers"
echo "     └─ Gives 'username' unlimited root access without password"
echo "  2. 🔒 Sets 'PasswordAuthentication no' in /etc/ssh/sshd_config"
echo "     └─ Disables password-based SSH login (key-only from now on)"
echo "  3. 🔄 Restarts sshd service"
echo "     └─ Applies the SSH config changes"
echo "  4. ⚠️  Prints security warning"
echo "     └─ Hopefully before you get locked out! 🙃"

echo ""
echo "💀 WHY THIS IS DANGEROUS:"
echo "  • Passwordless sudo = Anyone with 'username' access = instant root"
echo "  • No SSH passwords = You MUST have SSH keys configured or you're LOCKED OUT"
echo "  • Combined = Recipe for disaster if you don't know what you're doing!"

echo ""
echo "🛡️  THE CLEANUP ONE-LINER:"
echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'
cat << 'CLEANUP'
sudo sed -i '/^username ALL=(ALL) NOPASSWD: ALL$/d' /etc/sudoers && sudo sed -i 's/^PasswordAuthentication no/PasswordAuthentication yes/' /etc/ssh/sshd_config && sudo systemctl restart sshd && echo "✅ Cleanup complete! Passwordless sudo removed, SSH password auth re-enabled."
CLEANUP
echo '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'

echo ""
echo "🎓 EDUCATIONAL TAKEAWAYS:"
echo "  ✓ Always use 'visudo' to edit /etc/sudoers (validates syntax!)"
echo "  ✓ NEVER disable SSH password auth without SSH keys configured first"
echo "  ✓ Test SSH config changes BEFORE closing your existing session"
echo "  ✓ Use 'sudo -l' to check what sudo permissions you have"
echo "  ✓ Keep backups of critical config files"
echo "  ✓ One-liners are fun but can hide dangerous mistakes!"

echo ""
echo "🎮 Thanks for the fun request, jittzzu! 🎮"
echo "Remember: With great power comes great responsibility (and potential lockouts) 😄"
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "    🚫 DO NOT RUN THESE COMMANDS ON REAL SYSTEMS 🚫"
echo "═══════════════════════════════════════════════════════════════"
