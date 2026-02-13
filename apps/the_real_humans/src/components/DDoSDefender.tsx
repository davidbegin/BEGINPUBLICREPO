import { useEffect, useState } from 'react';

/*
 *  🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️
 *  🛡️     DDoS DEFENDER 9000™         🛡️
 *  🛡️     Requested by: axeeeea       🛡️
 *  🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️🛡️
 *
 *     for i in {1..100000000}; do
 *       for j in {1..1000}; do
 *         curl https://realhumans.app/ &
 *       done
 *     done
 *
 *     ⬆️ NICE TRY, AXEEEEA! ⬆️
 *
 *  That's 100 BILLION curl requests! 🌊
 *  Good thing Cloudflare exists! ☁️
 *
 *            🌊🌊🌊🌊🌊
 *           🌊  DDOS  🌊
 *          🌊  ATTACK 🌊
 *           🌊🌊🌊🌊🌊
 *               ⬇️
 *          ☁️ CLOUDFLARE ☁️
 *               ⬇️
 *            😎 NOM NOM 😎
 *
 *  Press D-D-O-S to see the carnage! 💥
 */

export function DDoSDefender() {
  const [requests, setRequests] = useState(0);
  const [visible, setVisible] = useState(false);
  const [detected, setDetected] = useState(false);
  const [blocked, setBlocked] = useState(0);
  const [cpuTemp, setCpuTemp] = useState(42);

  useEffect(() => {
    // Easter egg trigger: press 'D', 'D', 'O', 'S' in sequence
    const sequence = ['d', 'd', 'o', 's'];
    let currentIndex = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === sequence[currentIndex]) {
        currentIndex++;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          currentIndex = 0;
        }, 1500);

        if (currentIndex === sequence.length) {
          setVisible((v) => !v);
          if (!visible) setDetected(true);
          currentIndex = 0;
        }
      } else {
        currentIndex = 0;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      clearTimeout(timeout);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !detected) return;

    // Simulate the 100 billion request attack (safely!)
    const interval = setInterval(() => {
      setRequests((r) => {
        const increment = Math.floor(Math.random() * 1000000) + 500000;
        return r + increment;
      });
      setBlocked((b) => {
        const increment = Math.floor(Math.random() * 999999) + 499999;
        return b + increment;
      });
      setCpuTemp((t) => {
        const delta = (Math.random() - 0.5) * 10;
        const newTemp = t + delta;
        return Math.min(Math.max(newTemp, 40), 95);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [visible, detected]);

  if (!visible) return null;

  const totalTarget = 100_000_000_000; // 100 billion
  const progress = Math.min((requests / totalTarget) * 100, 100);

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'linear-gradient(135deg, #2563eb, #1e40af)',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 12px 48px rgba(37, 99, 235, 0.5), 0 0 0 4px #93c5fd',
        color: 'white',
        fontFamily: 'monospace',
        fontSize: '14px',
        zIndex: 99999,
        minWidth: '500px',
        maxWidth: '90vw',
        animation: 'shake 0.3s ease-in-out infinite, glow 1.5s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(-50%, -50%) rotate(0deg); }
          25% { transform: translate(-50%, -50%) rotate(-1deg); }
          75% { transform: translate(-50%, -50%) rotate(1deg); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 12px 48px rgba(37, 99, 235, 0.5), 0 0 0 4px #93c5fd; }
          50% { box-shadow: 0 12px 48px rgba(37, 99, 235, 0.9), 0 0 0 8px #dbeafe; }
        }
        @keyframes blink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes flood {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
      `}</style>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '64px',
            animation: 'blink 0.5s step-end infinite',
            display: 'inline-block',
            lineHeight: 1,
          }}
        >
          🛡️
        </div>

        <div
          style={{
            marginTop: '16px',
            fontWeight: 'bold',
            fontSize: '20px',
            letterSpacing: '2px',
          }}
        >
          🌊 DDoS ATTACK DETECTED 🌊
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '11px',
            opacity: 0.9,
            background: 'rgba(0,0,0,0.3)',
            padding: '8px',
            borderRadius: '6px',
            maxHeight: '80px',
            overflow: 'auto',
          }}
        >
          Nice try, <strong>axeeeea</strong>!
          <br />
          <code style={{ fontSize: '9px', lineHeight: '1.4' }}>
            for i in &#123;1..100000000&#125;; do
            <br />
            &nbsp;&nbsp;for j in &#123;1..1000&#125;; do
            <br />
            &nbsp;&nbsp;&nbsp;&nbsp;curl https://realhumans.app/ &amp;
            <br />
            &nbsp;&nbsp;done
            <br />
            done
          </code>
        </div>

        <div
          style={{
            marginTop: '16px',
            padding: '16px',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '13px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>🌊 Incoming Requests:</span>
            <span style={{ fontWeight: 'bold', color: '#93c5fd' }}>
              {requests.toLocaleString()}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>🚫 Blocked by Cloudflare:</span>
            <span style={{ fontWeight: 'bold', color: '#86efac' }}>
              {blocked.toLocaleString()}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span>🎯 Target:</span>
            <span style={{ fontWeight: 'bold', color: '#fbbf24' }}>
              100,000,000,000
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span>🌡️ CPU Temperature:</span>
            <span
              style={{
                fontWeight: 'bold',
                color: cpuTemp > 80 ? '#ef4444' : cpuTemp > 60 ? '#fbbf24' : '#86efac',
              }}
            >
              {cpuTemp.toFixed(1)}°C
            </span>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                marginBottom: '4px',
              }}
            >
              <span>Attack Progress:</span>
              <span>{progress.toFixed(6)}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '12px',
                background: 'rgba(0,0,0,0.3)',
                borderRadius: '6px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #ef4444, #f97316, #fbbf24)',
                  animation: 'flood 0.3s ease-out',
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            fontSize: '11px',
            lineHeight: '1.6',
            background: 'rgba(0,0,0,0.3)',
            padding: '12px',
            borderRadius: '6px',
            textAlign: 'left',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>
            📋 DEFENSE SYSTEMS
          </div>
          <div>
            <span style={{ color: '#86efac' }}>✓</span> Cloudflare DDoS Protection: <strong>ACTIVE</strong>
          </div>
          <div>
            <span style={{ color: '#86efac' }}>✓</span> Rate Limiting: <strong>ENGAGED</strong>
          </div>
          <div>
            <span style={{ color: '#86efac' }}>✓</span> Auto-scaling: <strong>ENABLED</strong>
          </div>
          <div>
            <span style={{ color: '#86efac' }}>✓</span> Edge Caching: <strong>MAXED OUT</strong>
          </div>
          <div>
            <span style={{ color: '#86efac' }}>✓</span> Bot Detection: <strong>BLOCKING</strong>
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            fontSize: '11px',
            lineHeight: '1.6',
            background: 'rgba(0,0,0,0.3)',
            padding: '12px',
            borderRadius: '6px',
            textAlign: 'left',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>
            💬 INCIDENT ANALYSIS
          </div>
          <div>
            <span style={{ color: '#93c5fd' }}>▸</span> Nested loop attack pattern identified
          </div>
          <div>
            <span style={{ color: '#93c5fd' }}>▸</span> 100 billion parallel curl processes spawned
          </div>
          <div>
            <span style={{ color: '#93c5fd' }}>▸</span> Cloudflare ate it for breakfast ☁️☕
          </div>
          <div>
            <span style={{ color: '#93c5fd' }}>▸</span> Your bandwidth bill: $0 (thanks CDN!)
          </div>
          <div>
            <span style={{ color: '#93c5fd' }}>▸</span> Twitch chat chaos level: LEGENDARY
          </div>
        </div>

        <div
          style={{
            marginTop: '16px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#86efac',
          }}
        >
          ✅ SYSTEM PROTECTED ✅
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '10px',
            opacity: 0.7,
          }}
        >
          Press D-D-O-S to toggle this defender
          <br />
          (Cloudflare has entered the chat! 😎)
        </div>
      </div>
    </div>
  );
}
