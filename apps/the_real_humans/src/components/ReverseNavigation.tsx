import { useEffect, useState } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  REVERSE NAVIGATION MODE                             ║
 * ║  Requested by: defyusall                             ║
 * ║  Left is Right, Right is Left - Pure chaos! ←→🔄    ║
 * ║  xmodmap -e "keysym Left = Right"                    ║
 * ║          -e "keysym Right = Left"                    ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const CHAOS_MESSAGES = [
  '← IS NOW →!',
  '→ IS NOW ←!',
  'NAVIGATION REVERSED!',
  'LEFT = RIGHT!',
  'RIGHT = LEFT!',
  'XMODMAP STRIKES AGAIN!',
  'DEFYUSALL\'S CHAOS!',
  'BACKWARDS IS FORWARDS!',
];

export function ReverseNavigation() {
  const [visible, setVisible] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);
  const [arrows, setArrows] = useState<Array<{ id: number; arrow: string; x: number; delay: number }>>([]);

  useEffect(() => {
    // Cycle through chaos messages
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % CHAOS_MESSAGES.length);
    }, 400);

    // Generate flying arrows
    const arrowSymbols = ['←', '→', '←', '→', '←', '→', '←', '→', '⇄', '↔'];
    const flyingArrows = arrowSymbols.map((arrow, i) => ({
      id: i,
      arrow,
      x: Math.random() * 100,
      delay: i * 0.2,
    }));
    setArrows(flyingArrows);

    // Auto-hide after 5 seconds
    const hideTimeout = setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => {
      clearInterval(messageInterval);
      clearTimeout(hideTimeout);
    };
  }, []);

  // Actually swap left/right arrow key behavior!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        console.log('%c→ Intercepted ← key! Sending → instead! 🔄', 'color: #ff00ff; font-size: 16px; font-weight: bold;');
        // Simulate right arrow press
        const rightEvent = new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          code: 'ArrowRight',
          keyCode: 39,
          bubbles: true,
        });
        document.dispatchEvent(rightEvent);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        console.log('%c← Intercepted → key! Sending ← instead! 🔄', 'color: #00ffff; font-size: 16px; font-weight: bold;');
        // Simulate left arrow press
        const leftEvent = new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          code: 'ArrowLeft',
          keyCode: 37,
          bubbles: true,
        });
        document.dispatchEvent(leftEvent);
      }
    };

    document.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      document.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-blue-900/80 via-purple-900/80 to-pink-900/80 backdrop-blur-sm"
      style={{
        animation: 'fadeIn 0.3s ease-in-out',
      }}
    >
      {/* Flying arrows in background */}
      {arrows.map((item) => (
        <div
          key={item.id}
          className="absolute text-7xl font-bold opacity-20 pointer-events-none"
          style={{
            left: `${item.x}%`,
            top: '-100px',
            animation: `fallAndWiggle 3s ease-in-out ${item.delay}s infinite`,
            color: item.arrow === '←' ? '#00ffff' : '#ff00ff',
          }}
        >
          {item.arrow}
        </div>
      ))}

      {/* Main chaos box */}
      <div
        className="relative bg-gradient-to-br from-cyan-900 via-blue-900 to-purple-900 p-12 rounded-2xl shadow-2xl border-4 border-cyan-400"
        style={{
          animation: 'wobble 0.5s ease-in-out infinite, glow 1.5s ease-in-out infinite',
        }}
      >
        <div className="absolute -top-8 -right-8 text-7xl" style={{ animation: 'spinReverse 3s linear infinite' }}>
          ⇄
        </div>
        <div className="absolute -bottom-8 -left-8 text-7xl" style={{ animation: 'spinReverse 3s linear infinite reverse' }}>
          ↔
        </div>

        <div className="text-center space-y-6">
          <h1
            className="text-7xl font-black text-cyan-300"
            style={{
              textShadow: '0 0 20px rgba(0, 255, 255, 0.8), 0 0 40px rgba(255, 0, 255, 0.5)',
              animation: 'rainbowCycle 2s linear infinite',
            }}
          >
            {CHAOS_MESSAGES[messageIndex]}
          </h1>

          <div className="text-3xl font-mono text-white bg-black/70 p-6 rounded-lg border-2 border-purple-400 space-y-2">
            <div className="text-cyan-400">$ xmodmap -e \</div>
            <div className="text-pink-300 ml-6">"keysym Left = Right" \</div>
            <div className="text-cyan-400 ml-4">-e \</div>
            <div className="text-pink-300 ml-6">"keysym Right = Left"</div>
          </div>

          <div className="flex items-center justify-center gap-4 text-5xl">
            <span className="text-cyan-400" style={{ animation: 'slideLeft 1s ease-in-out infinite' }}>
              ←
            </span>
            <span className="text-white font-bold">⇄</span>
            <span className="text-pink-400" style={{ animation: 'slideRight 1s ease-in-out infinite' }}>
              →
            </span>
          </div>

          <p className="text-2xl font-bold text-white">
            Pure navigation chaos by{' '}
            <span className="text-pink-300" style={{ animation: 'pulse 0.5s ease-in-out infinite' }}>
              defyusall
            </span>
            ! 🎮
          </p>

          <div className="text-4xl mt-4">
            <span style={{ animation: 'bounce 1s ease-in-out infinite', display: 'inline-block' }}>🔄</span>
            <span style={{ animation: 'bounce 1s ease-in-out 0.2s infinite', display: 'inline-block' }}>💫</span>
            <span style={{ animation: 'bounce 1s ease-in-out 0.4s infinite', display: 'inline-block' }}>⚡</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes wobble {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-1deg) scale(1.02); }
          75% { transform: rotate(1deg) scale(0.98); }
        }

        @keyframes spinReverse {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(0, 255, 255, 0.5); }
          50% { box-shadow: 0 0 40px rgba(255, 0, 255, 0.8); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        @keyframes rainbowCycle {
          0% { color: #00ffff; }
          16% { color: #0088ff; }
          33% { color: #8800ff; }
          50% { color: #ff00ff; }
          66% { color: #ff0088; }
          83% { color: #ff0044; }
          100% { color: #00ffff; }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }

        @keyframes slideLeft {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-20px); }
        }

        @keyframes slideRight {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(20px); }
        }

        @keyframes fallAndWiggle {
          0% {
            transform: translateY(0) rotate(0deg) translateX(0);
            opacity: 0.2;
          }
          25% {
            transform: translateY(25vh) rotate(90deg) translateX(-30px);
            opacity: 0.3;
          }
          50% {
            transform: translateY(50vh) rotate(180deg) translateX(30px);
            opacity: 0.3;
          }
          75% {
            transform: translateY(75vh) rotate(270deg) translateX(-30px);
            opacity: 0.2;
          }
          100% {
            transform: translateY(100vh) rotate(360deg) translateX(0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
