import { useEffect, useState } from 'react';

/*
 * ╔═══════════════════════════════════════════════════════╗
 * ║  KEYBOARD CHAOS MODAL                                ║
 * ║  Requested by: defyusall                             ║
 * ║  Celebrating the great keyboard rebellion! 🎹🔥      ║
 * ║  xmodmap -e "keysym Escape = Caps_Lock"              ║
 * ╚═══════════════════════════════════════════════════════╝
 */

const CHAOS_MESSAGES = [
  'ESC = CAPS LOCK?!',
  'KEYBOARD REBELLION!',
  'XMODMAP CHAOS MODE!',
  'THE KEYS HAVE REVOLTED!',
  'DEFYUSALL APPROVES!',
  'CAPS LOCK IS ESCAPE NOW!',
  'KEYBINDINGS? MORE LIKE KEYCHAOS!',
];

export function KeyboardChaos() {
  const [visible, setVisible] = useState(true);
  const [messageIndex, setMessageIndex] = useState(0);
  const [keysFlying, setKeysFlying] = useState<Array<{ id: number; key: string; x: number; delay: number }>>([]);

  useEffect(() => {
    // Cycle through chaos messages
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % CHAOS_MESSAGES.length);
    }, 400);

    // Generate flying keys
    const keys = ['ESC', 'CAPS', 'ESC', 'CAPS', 'ESC', 'CAPS', 'ESC', 'CAPS'];
    const flyingKeys = keys.map((key, i) => ({
      id: i,
      key,
      x: Math.random() * 100,
      delay: i * 0.15,
    }));
    setKeysFlying(flyingKeys);

    // Auto-hide after 5 seconds
    const hideTimeout = setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => {
      clearInterval(messageInterval);
      clearTimeout(hideTimeout);
    };
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      style={{
        animation: 'fadeIn 0.3s ease-in-out',
      }}
    >
      {/* Flying keys in background */}
      {keysFlying.map((item) => (
        <div
          key={item.id}
          className="absolute text-6xl font-bold opacity-20 pointer-events-none"
          style={{
            left: `${item.x}%`,
            top: '-100px',
            animation: `fallAndSpin 3s ease-in-out ${item.delay}s infinite`,
            color: item.key === 'ESC' ? '#ff4444' : '#44ff44',
          }}
        >
          {item.key}
        </div>
      ))}

      {/* Main chaos box */}
      <div
        className="relative bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 p-12 rounded-2xl shadow-2xl border-4 border-yellow-400"
        style={{
          animation: 'shake 0.3s ease-in-out infinite, pulse 1s ease-in-out infinite',
        }}
      >
        <div className="absolute -top-8 -right-8 text-6xl" style={{ animation: 'spin 2s linear infinite' }}>
          ⌨️
        </div>
        <div className="absolute -bottom-8 -left-8 text-6xl" style={{ animation: 'spin 2s linear infinite reverse' }}>
          🔥
        </div>

        <div className="text-center space-y-6">
          <h1
            className="text-6xl font-black text-yellow-300"
            style={{
              textShadow: '0 0 20px rgba(255, 255, 0, 0.8), 0 0 40px rgba(255, 0, 0, 0.5)',
              animation: 'rainbow 2s linear infinite',
            }}
          >
            {CHAOS_MESSAGES[messageIndex]}
          </h1>

          <div className="text-3xl font-mono text-white bg-black/50 p-4 rounded-lg border-2 border-green-400">
            <div className="text-green-400">$ xmodmap -e</div>
            <div className="text-yellow-300 ml-4">"keysym Escape = Caps_Lock"</div>
          </div>

          <p className="text-2xl font-bold text-white">
            Thanks for the chaos,{' '}
            <span className="text-pink-300" style={{ animation: 'pulse 0.5s ease-in-out infinite' }}>
              defyusall
            </span>
            ! 🎮
          </p>

          <div className="text-4xl mt-4">
            <span style={{ animation: 'bounce 1s ease-in-out infinite', display: 'inline-block' }}>🎹</span>
            <span style={{ animation: 'bounce 1s ease-in-out 0.2s infinite', display: 'inline-block' }}>💥</span>
            <span style={{ animation: 'bounce 1s ease-in-out 0.4s infinite', display: 'inline-block' }}>⚡</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes shake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-2deg); }
          75% { transform: rotate(2deg); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.9; }
        }

        @keyframes rainbow {
          0% { color: #ff0000; }
          16% { color: #ff8800; }
          33% { color: #ffff00; }
          50% { color: #00ff00; }
          66% { color: #0088ff; }
          83% { color: #8800ff; }
          100% { color: #ff0000; }
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        @keyframes fallAndSpin {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.2;
          }
          50% {
            opacity: 0.3;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
