import { useEffect, useState } from 'react';

/*
 *  ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞
 *  ∞  INFINITE LOOP COMPONENT  ∞
 *  ∞  Requested by: justus1338  ∞
 *  ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞
 *
 *     while(true) {
 *       console.log("stuck!");
 *     }
 *
 *  Press L-L-L to get stuck! 🔁
 */

export function InfiniteLoop() {
  const [iterations, setIterations] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Easter egg trigger: press 'L' three times
    let pressCount = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'l') {
        pressCount++;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          pressCount = 0;
        }, 1000);

        if (pressCount === 3) {
          setVisible((v) => !v);
          pressCount = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;

    // The "infinite" loop that's actually safe!
    const interval = setInterval(() => {
      setIterations((i) => {
        const next = i + 1;
        // Loop back to 0 after reaching infinity (∞ = 8 rotated)
        return next > 999999 ? 0 : next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        background: 'linear-gradient(45deg, #ff006e, #8338ec, #3a86ff)',
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        color: 'white',
        fontFamily: 'monospace',
        fontSize: '14px',
        zIndex: 9999,
        minWidth: '280px',
        animation: 'pulse 2s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
      `}</style>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '48px',
            animation: 'spin 2s linear infinite, rainbow 3s linear infinite',
            display: 'inline-block',
          }}
        >
          ∞
        </div>

        <div style={{ marginTop: '12px', fontWeight: 'bold' }}>
          🎉 INFINITE LOOP ACHIEVED! 🎉
        </div>

        <div
          style={{
            marginTop: '8px',
            fontSize: '12px',
            opacity: 0.9,
          }}
        >
          Thanks to: <strong>justus1338</strong>
        </div>

        <div
          style={{
            marginTop: '12px',
            padding: '8px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '6px',
            fontFamily: 'monospace',
          }}
        >
          <div>while (true) {'{'}</div>
          <div style={{ paddingLeft: '20px' }}>iterations: {iterations.toLocaleString()}</div>
          <div style={{ paddingLeft: '20px' }}>stuck: true</div>
          <div style={{ paddingLeft: '20px' }}>help: "press L L L"</div>
          <div>{'}'}</div>
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '10px',
            opacity: 0.7,
          }}
        >
          Press L-L-L to toggle this loop
        </div>
      </div>
    </div>
  );
}
