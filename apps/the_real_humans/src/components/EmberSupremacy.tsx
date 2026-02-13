import { useEffect, useState } from 'react';

export function EmberSupremacy() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => setShow(false), 10000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(135deg, #1a0000 0%, #4a0000 50%, #1a0000 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        animation: 'emberFadeIn 0.8s ease-out',
        pointerEvents: 'none',
      }}
    >
      <style>
        {`
          @keyframes emberFadeIn {
            from { opacity: 0; transform: scale(0.8); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes emberPulse {
            0%, 100% { transform: scale(1); text-shadow: 0 0 20px #ff4500, 0 0 40px #ff6347, 0 0 60px #ff4500; }
            50% { transform: scale(1.05); text-shadow: 0 0 30px #ff4500, 0 0 60px #ff6347, 0 0 90px #ff4500; }
          }
          @keyframes emberFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          @keyframes emberSpark {
            0%, 100% { opacity: 0; transform: translateY(0) scale(0); }
            50% { opacity: 1; transform: translateY(-20px) scale(1); }
          }
        `}
      </style>
      <div
        style={{
          textAlign: 'center',
          color: '#ff6347',
          fontFamily: 'monospace',
          maxWidth: '800px',
          padding: '40px',
          background: 'rgba(0, 0, 0, 0.8)',
          borderRadius: '20px',
          border: '3px solid #ff4500',
          boxShadow: '0 0 50px rgba(255, 69, 0, 0.5), inset 0 0 30px rgba(255, 69, 0, 0.2)',
        }}
      >
        <div
          style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '20px',
            animation: 'emberPulse 2s infinite',
            color: '#ff4500',
          }}
        >
          🔥 EMBER_AFTERDARK 🔥
        </div>
        <div
          style={{
            fontSize: '28px',
            marginBottom: '20px',
            color: '#ffa500',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '3px',
          }}
        >
          Supreme Runtime Authority
        </div>
        <div
          style={{
            fontSize: '18px',
            lineHeight: '1.8',
            color: '#ffcc00',
            marginBottom: '15px',
            animation: 'emberFloat 3s ease-in-out infinite',
          }}
        >
          <div style={{ marginBottom: '10px' }}>
            ⚡ <strong>CPU Affinity:</strong> All threads belong to ember
          </div>
          <div style={{ marginBottom: '10px' }}>
            🌙 <strong>Nocturnal Optimization:</strong> Peak performance after dark
          </div>
          <div style={{ marginBottom: '10px' }}>
            🎯 <strong>Process Priority:</strong> REAL_TIME (highest possible)
          </div>
          <div style={{ marginBottom: '10px' }}>
            🔒 <strong>Kernel Access:</strong> Ring 0 privileges granted
          </div>
          <div style={{ marginBottom: '10px' }}>
            💎 <strong>Cache Status:</strong> L1/L2/L3 reserved exclusively
          </div>
        </div>
        <div
          style={{
            fontSize: '16px',
            color: '#ff6347',
            marginTop: '25px',
            padding: '15px',
            background: 'rgba(255, 69, 0, 0.1)',
            borderRadius: '10px',
            border: '1px solid #ff4500',
          }}
        >
          <pre
            style={{
              margin: 0,
              color: '#00ff00',
              textAlign: 'left',
              fontSize: '14px',
              lineHeight: '1.6',
            }}
          >
            {`$ ps aux | grep runtime
ember    1337  99.9  99.9  ∞  ∞  ?  Ssl  00:00  ∞:∞ /usr/bin/supreme-runner
root     2468  0.0   0.0   0  0  ?  Z    00:00  0:00 [waiting_for_ember]
user     9999  0.0   0.0   0  0  ?  S    00:00  0:00 permission_denied`}
          </pre>
        </div>
        <div
          style={{
            fontSize: '20px',
            marginTop: '25px',
            color: '#ff4500',
            fontWeight: 'bold',
            animation: 'emberPulse 1.5s infinite',
          }}
        >
          🔥 Because the runtime doesn't just run... it burns 🔥
        </div>
        <div
          style={{
            fontSize: '12px',
            marginTop: '20px',
            color: '#888',
            fontStyle: 'italic',
          }}
        >
          [System Message: All other users operate in interpreted mode only]
        </div>
      </div>
    </div>
  );
}
