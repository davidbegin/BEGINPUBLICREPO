import { useEffect, useState } from 'react';

// 💻 Urandom Stream Hook - Activates on special command from x7ekmx! 💻
// Type "urandom" or use Ctrl+U to toggle the glorious base64 chaos!

export function useUrandomStream(onActivate: () => void) {
  const [buffer, setBuffer] = useState('');

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl+U toggles Urandom mode (U for Urandom!)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        onActivate();
        return;
      }

      // Build up buffer for "urandom" command
      const newBuffer = (buffer + e.key).toLowerCase().slice(-7);
      setBuffer(newBuffer);

      if (newBuffer === 'urandom') {
        onActivate();
        setBuffer(''); // Reset after activation
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [buffer, onActivate]);
}
