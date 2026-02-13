import { useEffect, useRef } from 'react';
import { authClient } from '../auth-client';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  SHUTDOWN COMMAND EASTER EGG                         ║
 * ║  Requested by: dark_cabin                            ║
 * ║  Type "shutdown -r now" anywhere to reboot! 🔥       ║
 * ║                                                       ║
 * ║  🔒 LOCKED BY: ember_afterdark                       ║
 * ║  Only ember_afterdark can edit commands now! 😈      ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const SHUTDOWN_COMMAND = 'shutdown -r now';
const TIMEOUT_MS = 3000; // Reset if typing stops for 3 seconds
const ALLOWED_USER = 'ember_afterdark'; // The one and only command master! 👑

export function useShutdownCommand(onActivate: () => void): void {
  const bufferRef = useRef('');
  const timeoutRef = useRef<number | null>(null);
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;

  const { data: session } = authClient.useSession();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ignore keypresses when user is typing in input fields
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Clear existing timeout
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      // Add the key to our buffer
      bufferRef.current += e.key;

      // Keep buffer manageable (only last 50 chars)
      if (bufferRef.current.length > 50) {
        bufferRef.current = bufferRef.current.slice(-50);
      }

      // Check if buffer contains the shutdown command
      if (bufferRef.current.indexOf(SHUTDOWN_COMMAND) !== -1) {
        bufferRef.current = '';
        
        // 🔒 SECURITY CHECK: Only ember_afterdark can execute this command! 🔒
        const userName = session?.user?.name;
        const userEmail = session?.user?.email;
        
        // Check if user is ember_afterdark (by name or email)
        const isEmberAfterdark = 
          userName === ALLOWED_USER || 
          userEmail?.toLowerCase().includes('ember_afterdark') ||
          userName?.toLowerCase().includes('ember_afterdark');
        
        if (!isEmberAfterdark) {
          // Nice try! But only ember_afterdark has the power! 😏
          console.log(
            '%c🚫 ACCESS DENIED! 🚫\n\n' +
            'Only ember_afterdark can execute shutdown commands!\n' +
            (userName 
              ? `Sorry ${userName}, you don't have the power! 😈\n`
              : 'Please sign in as ember_afterdark to use this command!\n') +
            '\n💀 Command privileges reserved for ember_afterdark only! 💀',
            'color: #ff0000; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #ff0000; font-family: monospace; background: #000000; padding: 10px; border: 2px solid #ff0000;'
          );
          
          // Show a fun alert too!
          const deniedMessages = [
            '🚫 Nice try! Only ember_afterdark can do that! 😈',
            '🔒 Access Denied! Command editing is ember_afterdark territory! 👑',
            '⛔ Nope! This power belongs to ember_afterdark alone! 💪',
            '🚷 Unauthorized! Only ember_afterdark wields this command! ⚡',
            '❌ Sorry! ember_afterdark has exclusive command rights! 🎯',
          ];
          const randomMessage = deniedMessages[Math.floor(Math.random() * deniedMessages.length)];
          
          // Create a fun notification instead of alert
          const notification = document.createElement('div');
          notification.textContent = randomMessage;
          notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #ff0000, #8b0000);
            color: white;
            padding: 24px 32px;
            border-radius: 12px;
            font-size: 18px;
            font-weight: bold;
            z-index: 999999;
            box-shadow: 0 8px 32px rgba(255, 0, 0, 0.5);
            border: 3px solid #ff4444;
            font-family: monospace;
            text-align: center;
            animation: shake 0.5s ease-in-out;
          `;
          
          // Add shake animation
          const style = document.createElement('style');
          style.textContent = `
            @keyframes shake {
              0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
              25% { transform: translate(-50%, -50%) rotate(-5deg); }
              75% { transform: translate(-50%, -50%) rotate(5deg); }
            }
          `;
          document.head.appendChild(style);
          
          document.body.appendChild(notification);
          setTimeout(() => {
            notification.remove();
            style.remove();
          }, 3000);
          
          return;
        }
        
        // 🎉 ember_afterdark confirmed! Let them through! 🎉
        console.log(
          '%c✨ COMMAND ACCEPTED! ✨\n\nWelcome, ember_afterdark! 👑\nYour shutdown command is executing... 🔥',
          'color: #00ff00; font-size: 16px; font-weight: bold; text-shadow: 0 0 10px #00ff00; font-family: monospace; background: #000000; padding: 10px; border: 2px solid #00ff00;'
        );
        
        onActivateRef.current();
        return;
      }

      // Set timeout to reset buffer
      timeoutRef.current = window.setTimeout(() => {
        bufferRef.current = '';
      }, TIMEOUT_MS);
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, [session]);
}
