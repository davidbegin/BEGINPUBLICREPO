import { useEffect, useState } from 'react';

/*
 * 🎉🎉🎉════════════════════════════════════════🎉🎉🎉
 *  TRIPLE FUN MODE ACTIVATED!
 *  Requested by: justus1338 (Twitch Chat)
 *  
 *  Because typing "fun: fun: fun:" means you're
 *  SERIOUS about having a good time! 🎊
 *  
 *  Features:
 *  - Rainbow spinning fun meter
 *  - Chaotic confetti explosion
 *  - Random fun facts about fun
 *  - Maximum vibes only
 * 🎉🎉🎉════════════════════════════════════════🎉🎉🎉
 */

const FUN_FACTS = [
  '🎮 Did you know? The word "fun" appears 3 times in this request!',
  '🌈 Fun fact: You just unlocked TRIPLE FUN MODE!',
  '🎪 Scientists confirm: This is 300% more fun than regular fun!',
  '🎨 Breaking: Local user discovers secret fun multiplier!',
  '🎭 Fun: It\'s not just a word, it\'s a lifestyle!',
  '🎪 Congratulations! You are now certified fun!',
  '🎢 Warning: Fun levels exceeding normal parameters!',
  '🎠 Achievement Unlocked: Master of Fun',
  '🎡 The Fun Council has approved your application!',
  '🎰 Random fun generator: MAXIMUM OVERDRIVE!',
];

const CONFETTI_EMOJIS = [
  '🎉', '🎊', '✨', '🌟', '💫', '⭐', '🎈', '🎀', 
  '🎁', '🎮', '🎯', '🎪', '🎨', '🎭', '🎬', '🎤',
  '🎧', '🎸', '🎹', '🎺', '🎻', '🥁', '🎲', '🎰',
];

type Confetti = {
  id: number;
  emoji: string;
  left: number;
  delay: number;
  duration: number;
};

export default function TripleFunMode() {
  const [funFact, setFunFact] = useState(FUN_FACTS[0]);
  const [funLevel, setFunLevel] = useState(0);
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    // Fun fact rotation
    const factInterval = setInterval(() => {
      setFunFact(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]);
    }, 3000);

    // Fun level animation
    const levelInterval = setInterval(() => {
      setFunLevel((prev) => (prev >= 300 ? 0 : prev + 1));
    }, 20);

    // Rotation animation
    const rotationInterval = setInterval(() => {
      setRotation((prev) => (prev + 2) % 360);
    }, 16);

    // Generate confetti
    const confettiInterval = setInterval(() => {
      const newConfetti: Confetti = {
        id: Date.now() + Math.random(),
        emoji: CONFETTI_EMOJIS[Math.floor(Math.random() * CONFETTI_EMOJIS.length)],
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
      };
      setConfetti((prev) => [...prev.slice(-50), newConfetti]);
    }, 150);

    return () => {
      clearInterval(factInterval);
      clearInterval(levelInterval);
      clearInterval(rotationInterval);
      clearInterval(confettiInterval);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        overflow: 'hidden',
      }}
    >
      {/* Confetti rain */}
      {confetti.map((piece) => (
        <div
          key={piece.id}
          style={{
            position: 'absolute',
            top: '-50px',
            left: `${piece.left}%`,
            fontSize: '24px',
            animation: `fall ${piece.duration}s linear ${piece.delay}s`,
            opacity: 0.8,
          }}
        >
          {piece.emoji}
        </div>
      ))}

      {/* Fun meter in top right */}
      <div
        style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '15px 20px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          color: 'white',
          fontWeight: 'bold',
          textAlign: 'center',
          transform: `rotate(${Math.sin(rotation * Math.PI / 180) * 5}deg)`,
          transition: 'transform 0.016s ease-out',
        }}
      >
        <div style={{ fontSize: '14px', marginBottom: '8px' }}>
          🎉 TRIPLE FUN METER 🎉
        </div>
        <div
          style={{
            fontSize: '32px',
            background: `linear-gradient(90deg, 
              hsl(${funLevel}, 100%, 50%), 
              hsl(${(funLevel + 60) % 360}, 100%, 50%), 
              hsl(${(funLevel + 120) % 360}, 100%, 50%)
            )`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {funLevel}%
        </div>
      </div>

      {/* Fun fact banner */}
      <div
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          padding: '12px 24px',
          borderRadius: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '16px',
          maxWidth: '80%',
          textAlign: 'center',
          animation: 'bounce 2s ease-in-out infinite',
        }}
      >
        {funFact}
      </div>

      {/* CSS animations */}
      <style>
        {`
          @keyframes fall {
            0% {
              transform: translateY(0) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translateY(100vh) rotate(360deg);
              opacity: 0;
            }
          }

          @keyframes bounce {
            0%, 100% {
              transform: translateX(-50%) translateY(0);
            }
            50% {
              transform: translateX(-50%) translateY(-10px);
            }
          }
        `}
      </style>
    </div>
  );
}
