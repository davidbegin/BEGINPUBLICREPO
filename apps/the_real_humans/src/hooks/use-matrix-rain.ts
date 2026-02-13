import { useEffect, useState } from 'react';

// 🎬 Matrix Rain Hook - Activates on special command from zinnusl! 🎬
// Type "matrix" in the console or use Ctrl+M to toggle!

export function useMatrixRain(onActivate: () => void) {
  const [buffer, setBuffer] = useState('');

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl+M toggles Matrix mode
      if (e.ctrlKey && e.key === 'm') {
        e.preventDefault();
        onActivate();
        return;
      }

      // Build up buffer for "matrix" command
      const newBuffer = (buffer + e.key).toLowerCase().slice(-6);
      setBuffer(newBuffer);

      if (newBuffer === 'matrix') {
        onActivate();
        setBuffer(''); // Reset after activation
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [buffer, onActivate]);

  // Auto-activate on mount because zinnusl wants it NOW! 🔥
  useEffect(() => {
    // Give the page a moment to load, then MATRIX TIME!
    const timer = setTimeout(() => {
      onActivate();
    }, 1000);

    return () => clearTimeout(timer);
  }, [onActivate]);
}
