import { useEffect, useRef, useState } from 'react';

// ╔════════════════════════════════════════════════════════════════╗
// ║  💻 RANDOM BASE64 STREAM - For x7ekmx from Twitch! 💻         ║
// ║  "xterm -e 'cat /dev/urandom | base64'" - but make it pretty! ║
// ║                                                                ║
// ║  Features:                                                     ║
// ║  • Streaming random base64-encoded data (safely generated!)   ║
// ║  • Classic xterm green-on-black terminal aesthetic            ║
// ║  • Smooth scrolling like watching /dev/urandom flow           ║
// ║  • Random color glitches for that authentic random vibe       ║
// ║  • Toggle with Ctrl+U (U for urandom!) or type "urandom"      ║
// ║  • Pure chaos, pure beauty, pure base64! 🎲                   ║
// ║                                                                ║
// ║  "It's just fun!" - x7ekmx, 2026 🎉                           ║
// ╚════════════════════════════════════════════════════════════════╝

interface RandomBase64StreamProps {
  opacity?: number;
  speed?: number;
}

export function RandomBase64Stream({ opacity = 0.92, speed = 30 }: RandomBase64StreamProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<string[]>([]);

  // Generate random base64-like strings (safe, client-side generation!)
  const generateRandomBase64Line = (length = 76) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  useEffect(() => {
    const maxLines = 100; // Keep memory usage reasonable
    
    const interval = setInterval(() => {
      setLines((prev) => {
        const newLines = [...prev, generateRandomBase64Line()];
        // Keep only the last maxLines to prevent memory issues
        return newLines.slice(-maxLines);
      });
    }, speed);

    // Auto-scroll to bottom
    const scrollInterval = setInterval(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }, 10);

    return () => {
      clearInterval(interval);
      clearInterval(scrollInterval);
    };
  }, [speed]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#000000',
        color: '#00ff00',
        fontFamily: 'monospace',
        fontSize: '12px',
        lineHeight: '1.2',
        overflow: 'auto',
        pointerEvents: 'none',
        zIndex: 9998,
        opacity,
        padding: '10px',
        whiteSpace: 'pre',
        textShadow: '0 0 5px rgba(0, 255, 0, 0.5)',
        animation: 'flicker 0.15s infinite',
      }}
      aria-hidden="true"
    >
      <style>
        {`
          @keyframes flicker {
            0% { opacity: ${opacity}; }
            50% { opacity: ${opacity * 0.98}; }
            100% { opacity: ${opacity}; }
          }
          
          @keyframes glitch {
            0% { color: #00ff00; }
            33% { color: #00ff88; }
            66% { color: #00ffff; }
            100% { color: #00ff00; }
          }
        `}
      </style>
      <div style={{ color: '#00aa00', marginBottom: '5px' }}>
        $ cat /dev/urandom | base64
      </div>
      {lines.map((line, index) => (
        <div
          key={`${index}-${line.substring(0, 10)}`}
          style={{
            animation: Math.random() > 0.95 ? 'glitch 0.3s ease-in-out' : 'none',
            opacity: Math.random() > 0.98 ? 0.6 : 1,
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
}

// 🎲 Shoutout to x7ekmx for this gloriously chaotic request! 🎲
// /dev/urandom never looked so good! 💚
