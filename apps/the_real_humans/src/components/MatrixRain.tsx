import { useEffect, useRef } from 'react';

// ╔═══════════════════════════════════════════════════════════════╗
// ║  🎬 MATRIX RAIN EFFECT - For zinnusl from Twitch! 🎬          ║
// ║  Making the terminal look SUPER COOL with falling green code!║
// ║                                                               ║
// ║  Features:                                                    ║
// ║  • Authentic Matrix-style falling characters                  ║
// ║  • Mix of katakana, latin, numbers, and symbols              ║
// ║  • Smooth animation at ~30fps for that retro feel            ║
// ║  • Configurable opacity with screen blend mode               ║
// ║  • Toggle with Ctrl+M or typing "matrix"                     ║
// ║  • Auto-activates on load for instant coolness!              ║
// ║                                                               ║
// ║  Welcome to the Matrix, Neo... I mean, zinnusl! 😎           ║
// ╚═══════════════════════════════════════════════════════════════╝

interface MatrixRainProps {
  opacity?: number;
}

export function MatrixRain({ opacity = 0.15 }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas to full window size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Matrix characters - mix of katakana, latin, numbers, and cool symbols
    const matrixChars =
      'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$+-*/=%"\'#&_(),.;:?!\\|{}<>[]^~';
    const chars = matrixChars.split('');

    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);

    // Array to track the y position of each column
    const drops: number[] = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * -100; // Start at random positions above canvas
    }

    // Different shades of green for that authentic Matrix look
    const colors = [
      'rgba(0, 255, 0, 0.95)', // Bright green - the "new" characters
      'rgba(0, 200, 0, 0.8)',
      'rgba(0, 150, 0, 0.6)',
      'rgba(0, 100, 0, 0.4)',
    ];

    const draw = () => {
      // Black background with slight transparency for trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Set font
      ctx.font = `${fontSize}px monospace`;

      // Draw characters
      for (let i = 0; i < drops.length; i++) {
        // Random character from the matrix
        const char = chars[Math.floor(Math.random() * chars.length)];

        // Use brightest green for the leading character
        ctx.fillStyle = colors[0];

        // Draw the character
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(char, x, y);

        // Randomly reset drops and add some variance to speed
        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }

        // Move the drop down (with slight random variance for organic feel)
        drops[i] += Math.random() > 0.95 ? 2 : 1;
      }
    };

    // Animation loop
    const interval = setInterval(draw, 33); // ~30fps for that retro feel

    // Cleanup
    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9999,
        opacity,
        mixBlendMode: 'screen', // Makes it blend nicely with content
      }}
      aria-hidden="true"
    />
  );
}

// 🔥 Shoutout to zinnusl for this epic request! 🔥
// Welcome to the Matrix, Neo... I mean, zinnusl! 😎
