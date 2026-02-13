import { useEffect, useState, useRef } from 'react';

/**
 * RNG Spam Simulator - Easter Egg Component
 * Simulates the chaotic energy of: while :; do dd if=/dev/urandom of=file bs=1M count=256; done
 * But harmless and fun! 🎲
 */
export default function RNGSpamSimulator() {
  const [files, setFiles] = useState<Array<{ id: number; progress: number; size: string }>>([]);
  const [totalChaos, setTotalChaos] = useState(0);
  const intervalRef = useRef<number | undefined>(undefined);
  const counterRef = useRef(1);

  useEffect(() => {
    // Start the chaos!
    intervalRef.current = window.setInterval(() => {
      const fileId = counterRef.current % 400 + 1; // Modulo 400 like the original!
      counterRef.current++;

      setFiles((prev) => {
        const existing = prev.find((f) => f.id === fileId);
        if (existing) {
          // Update progress
          const newProgress = Math.min(existing.progress + Math.random() * 30, 100);
          if (newProgress >= 100) {
            // File complete! Add to chaos counter
            setTotalChaos((c) => c + 256);
            return prev.filter((f) => f.id !== fileId);
          }
          return prev.map((f) => (f.id === fileId ? { ...f, progress: newProgress } : f));
        }
        // New file spawned!
        return [
          ...prev.slice(-5), // Keep only last 5 for display
          { id: fileId, progress: Math.random() * 15, size: '256M' },
        ];
      });
    }, 200); // Chaotic speed!

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const getRandomHex = () => {
    return Math.random().toString(16).substring(2, 10).toUpperCase();
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
        border: '2px solid #00ff00',
        borderRadius: '8px',
        padding: '16px',
        color: '#00ff00',
        fontFamily: 'monospace',
        fontSize: '11px',
        maxWidth: '400px',
        boxShadow: '0 0 20px rgba(0, 255, 0, 0.3)',
        zIndex: 9999,
        animation: 'glitch 0.3s infinite',
      }}
    >
      <style>
        {`
          @keyframes glitch {
            0%, 100% { transform: translate(0); }
            25% { transform: translate(-1px, 1px); }
            50% { transform: translate(1px, -1px); }
            75% { transform: translate(-1px, -1px); }
          }
          @keyframes blink { 50% { opacity: 0; } }
        `}
      </style>

      <div style={{ marginBottom: '12px', borderBottom: '1px solid #00ff00', paddingBottom: '8px' }}>
        <div style={{ fontSize: '13px', fontWeight: 'bold' }}>
          🎲 RNG SPAM SIMULATOR 🎲
        </div>
        <div style={{ fontSize: '9px', color: '#00aa00', marginTop: '4px' }}>
          d=./rngspam; mkdir -p "$d"; while :; do...
        </div>
      </div>

      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '10px', opacity: 0.8 }}>
          Total Chaos Generated: <span style={{ color: '#ffff00' }}>{totalChaos}MB</span>
        </div>
        <div style={{ fontSize: '10px', opacity: 0.8 }}>
          File Counter: <span style={{ color: '#ff00ff' }}>{counterRef.current}</span> (mod 400)
        </div>
      </div>

      <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
        {files.map((file) => (
          <div
            key={file.id}
            style={{
              marginBottom: '8px',
              padding: '6px',
              background: 'rgba(0, 255, 0, 0.1)',
              borderLeft: '2px solid #00ff00',
            }}
          >
            <div style={{ fontSize: '10px', marginBottom: '4px' }}>
              dd if=/dev/urandom of=./rngspam/file_{file.id}.bin bs=1M count=256
            </div>
            <div
              style={{
                background: '#000',
                height: '8px',
                borderRadius: '4px',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                style={{
                  background: 'linear-gradient(90deg, #00ff00, #00aa00)',
                  height: '100%',
                  width: `${file.progress}%`,
                  transition: 'width 0.2s',
                }}
              />
            </div>
            <div style={{ fontSize: '9px', marginTop: '2px', color: '#00aa00' }}>
              {Math.floor(file.progress)}% • {getRandomHex()} {getRandomHex()}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: '12px',
          fontSize: '9px',
          opacity: 0.6,
          textAlign: 'center',
          animation: 'blink 1s infinite',
        }}
      >
        ▓▓▓ INFINITE LOOP DETECTED ▓▓▓
      </div>
    </div>
  );
}
