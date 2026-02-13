import { useEffect } from 'react';
import { useChaosMode } from '../hooks/use-chaos-mode';

/*
 *  🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀
 *  🌀    CHAOS MODE COMPONENT     🌀
 *  🌀  Requested by: nicemonitortanbro  🌀
 *  🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀🌀
 *
 *  Applies chaotic transforms to the entire page!
 *  Inspired by: hyprctl monitor chaos script
 *
 *  Press C-H-A-O-S to toggle! 🎨🔄
 */

export function ChaosMode() {
  const { isChaos, transform } = useChaosMode();

  useEffect(() => {
    if (!isChaos) {
      // Reset document styles
      document.body.style.transform = '';
      document.body.style.filter = '';
      document.body.style.transition = '';
      return;
    }

    // Apply chaotic transforms with smooth transitions
    document.body.style.transition = 'transform 2s ease-in-out, filter 2s ease-in-out';
    document.body.style.transform = `
      rotate(${transform.rotate}deg)
      scale(${transform.scale})
      translate(${transform.translateX}px, ${transform.translateY}px)
    `;
    document.body.style.filter = `
      hue-rotate(${transform.hueRotate}deg)
      brightness(${transform.brightness})
      saturate(${transform.saturate})
    `;
  }, [isChaos, transform]);

  if (!isChaos) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '16px 24px',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.4)',
        color: 'white',
        fontFamily: 'monospace',
        fontSize: '14px',
        zIndex: 9999,
        minWidth: '280px',
        animation: 'chaosGlow 2s ease-in-out infinite',
        border: '2px solid rgba(255,255,255,0.3)',
      }}
    >
      <style>{`
        @keyframes chaosGlow {
          0%, 100% {
            box-shadow: 0 10px 40px rgba(102, 126, 234, 0.6);
          }
          50% {
            box-shadow: 0 10px 60px rgba(118, 75, 162, 0.8);
          }
        }
        @keyframes chaosRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            fontSize: '48px',
            animation: 'chaosRotate 3s linear infinite',
            display: 'inline-block',
          }}
        >
          🌀
        </div>

        <div style={{ marginTop: '12px', fontWeight: 'bold', fontSize: '16px' }}>
          ⚡ CHAOS MODE ACTIVE ⚡
        </div>

        <div
          style={{
            marginTop: '8px',
            fontSize: '11px',
            opacity: 0.9,
          }}
        >
          Thanks to: <strong>nicemonitortanbro</strong>
        </div>

        <div
          style={{
            marginTop: '12px',
            padding: '10px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '6px',
            fontSize: '12px',
            textAlign: 'left',
          }}
        >
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#f093fb' }}>rotate:</span> {transform.rotate}°
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#4facfe' }}>scale:</span> {transform.scale.toFixed(2)}
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#43e97b' }}>hue:</span> {transform.hueRotate}°
          </div>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#fa709a' }}>brightness:</span> {transform.brightness.toFixed(2)}
          </div>
          <div>
            <span style={{ color: '#fee140' }}>saturate:</span> {transform.saturate.toFixed(2)}
          </div>
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '10px',
            opacity: 0.7,
            fontStyle: 'italic',
          }}
        >
          🎮 Press C-H-A-O-S to toggle 🎮
        </div>
      </div>
    </div>
  );
}
