import { useEffect } from 'react';

/**
 * Hook to detect the xmodmap arrow swap command
 * Listens for: "xmodmap left right" or similar variations
 * Requested by: defyusall
 */
export function useReverseNavigation(callback: () => void) {
  useEffect(() => {
    let commandBuffer = '';
    let lastKeyTime = Date.now();

    const handleKeyPress = (e: KeyboardEvent) => {
      const currentTime = Date.now();

      // Reset buffer if more than 2 seconds between keypresses
      if (currentTime - lastKeyTime > 2000) {
        commandBuffer = '';
      }

      lastKeyTime = currentTime;
      commandBuffer += e.key.toLowerCase();

      // Keep only last 50 characters to prevent memory issues
      if (commandBuffer.length > 50) {
        commandBuffer = commandBuffer.slice(-50);
      }

      // Check for various trigger phrases
      const triggers = [
        'xmodmapleftright',
        'xmodmaprightleft',
        'leftright',
        'rightleft',
        'swaparrows',
        'reversearrows',
        'arrowswap',
      ];

      for (const trigger of triggers) {
        if (commandBuffer.includes(trigger)) {
          console.log(
            '%c🔄 REVERSE NAVIGATION ACTIVATED! Left ← → Right swap detected! 🔄',
            'color: #00ffff; font-size: 20px; font-weight: bold; text-shadow: 0 0 10px #00ffff; font-family: monospace;'
          );
          callback();
          commandBuffer = ''; // Reset after activation
          break;
        }
      }
    };

    window.addEventListener('keypress', handleKeyPress);

    return () => {
      window.removeEventListener('keypress', handleKeyPress);
    };
  }, [callback]);
}
