import { useEffect, useState } from 'react';

/**
 * Easter egg hook: Press Ctrl+Shift+O to toggle "screen off" mode
 * Requested by the_northrock from Twitch chat 🎮
 */
export function useScreenOff() {
  const [screenOff, setScreenOff] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+O toggles screen off mode
      if (e.ctrlKey && e.shiftKey && e.key === 'O') {
        e.preventDefault();
        setScreenOff((prev) => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (screenOff) {
      // Disable all input
      document.body.style.pointerEvents = 'none';
      document.body.style.userSelect = 'none';
      
      // Create the "screen off" overlay
      const overlay = document.createElement('div');
      overlay.id = 'screen-off-overlay';
      overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%);
        z-index: 999999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: monospace;
        color: #00ff00;
        pointer-events: all;
        cursor: pointer;
        animation: fadeIn 0.5s ease-in;
      `;

      const style = document.createElement('style');
      style.textContent = `
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes blink {
          0%, 50%, 100% { opacity: 1; }
          25%, 75% { opacity: 0.3; }
        }
        @keyframes powerButton {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `;
      document.head.appendChild(style);

      // Add fun ASCII art and message
      overlay.innerHTML = `
        <div style="text-align: center; max-width: 600px; padding: 20px;">
          <div style="font-size: 48px; margin-bottom: 20px; animation: powerButton 2s infinite;">
            ⚫
          </div>
          <pre style="font-size: 14px; line-height: 1.4; color: #00ff00; animation: blink 3s infinite;">
   _____ _____ _____  _____ _____ _   _    ___  _____ _____ 
  /  ___/  ___|  __ \\|  ___|  ___| \\ | |   / _ \\|  ___|  ___|
  \\ '---.| |   | |  \\/| |__ | |__ |  \\| |  | | | | |_  | |_   
   '--. | |   | | __ |  __||  __|| . \` |  | | | |  _| |  _|  
  /\\__/ | |___| |_\\ \\| |___| |___| |\\  |  | |_| | |   | |    
  \\____/ \\____/\\____/\\____/\\____/\\_| \\_/   \\___/\\_|   \\_|    
          </pre>
          <p style="font-size: 16px; margin: 20px 0; color: #00dd00;">
            Screen powered down by <strong>the_northrock</strong> 🎮
          </p>
          <p style="font-size: 12px; color: #888; margin: 10px 0;">
            All user input disabled. Touch grass mode: ACTIVATED ✓
          </p>
          <p style="font-size: 14px; margin-top: 30px; animation: blink 2s infinite; color: #ffff00;">
            Click anywhere or press Ctrl+Shift+O to wake up...
          </p>
        </div>
      `;

      overlay.addEventListener('click', () => {
        setScreenOff(false);
      });

      document.body.appendChild(overlay);

      // Also allow Ctrl+Shift+O to turn it back on
      const handleWakeUp = (e: KeyboardEvent) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'O') {
          e.preventDefault();
          setScreenOff(false);
        }
      };
      overlay.addEventListener('keydown', handleWakeUp);

      return () => {
        document.body.style.pointerEvents = '';
        document.body.style.userSelect = '';
        overlay.remove();
        style.remove();
      };
    }
  }, [screenOff]);

  return screenOff;
}
