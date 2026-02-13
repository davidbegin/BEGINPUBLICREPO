import { useState, useEffect } from 'react';

/*
 * 🥬═══════════════════════════════════════════════════════🥬
 * ║        STEAM VEGAN EDITION - GAME STORE v4.20        ║
 * ║     Requested by: chillierdavro (Twitch Chat)        ║
 * ║                                                       ║
 * ║  💳 Vegan Credit Card Balance: ∞ Carrots             ║
 * ║  🎮 Games Installed: ALL OF THEM                     ║
 * ║  🌱 100% Plant-Based Gaming Experience               ║
 * 🥬═══════════════════════════════════════════════════════🥬
 */

interface Game {
  id: number;
  name: string;
  price: string;
  emoji: string;
  veganRating: string;
}

const VEGAN_GAMES: Game[] = [
  { id: 1, name: 'Lettuce Duty: Modern Farmfare', price: '420 🥕', emoji: '🥬', veganRating: '100% Cruelty-Free' },
  { id: 2, name: 'The Kalecher 3: Wild Salad', price: '69 🥕', emoji: '🥗', veganRating: 'Certified Organic' },
  { id: 3, name: 'Counter-Strike: Gluten Offensive', price: '16 🥕', emoji: '🌾', veganRating: 'Non-GMO' },
  { id: 4, name: 'Portal: Tofu Edition', price: '199 🥕', emoji: '🧈', veganRating: 'Soy-Based' },
  { id: 5, name: 'Half-Leaf 3', price: '999999 🥕', emoji: '🌿', veganRating: 'Never Released' },
  { id: 6, name: 'DOOM: Eternal Harvest', price: '666 🥕', emoji: '🎃', veganRating: 'Brutally Nutritious' },
  { id: 7, name: 'Minecraft: Bean Edition', price: '27 🥕', emoji: '🫘', veganRating: 'Procedurally Generated' },
  { id: 8, name: 'Overcooked 2 (Vegan DLC)', price: '50 🥕', emoji: '👨‍🍳', veganRating: 'No Animals Harmed' },
  { id: 9, name: 'Dark Souls: Prepare to Dice (Vegetables)', price: '420 🥕', emoji: '🥒', veganRating: 'Very Hard to Digest' },
  { id: 10, name: 'Farming Simulator 2077', price: '2077 🥕', emoji: '🚜', veganRating: 'Cyberpunk Organic' },
];

export const SteamVeganStore = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [purchasedGames, setPurchasedGames] = useState<Set<number>>(new Set());
  const [carrotBalance, setCarrotBalance] = useState(999999);
  const [purchaseAnimation, setPurchaseAnimation] = useState<number | null>(null);
  const [showInstallProgress, setShowInstallProgress] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);

  useEffect(() => {
    // Infinite carrots cheat code (they're vegan, so unlimited!)
    const interval = setInterval(() => {
      setCarrotBalance((prev) => Math.min(prev + 420, 999999));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showInstallProgress) {
      const interval = setInterval(() => {
        setInstallProgress((prev) => {
          if (prev >= 100) {
            setShowInstallProgress(false);
            return 0;
          }
          return prev + Math.random() * 15;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [showInstallProgress]);

  const buyGame = (game: Game) => {
    setPurchaseAnimation(game.id);
    setPurchasedGames((prev) => new Set([...prev, game.id]));
    setShowInstallProgress(true);
    setInstallProgress(0);
    
    // Vegan credit card never declines!
    setTimeout(() => {
      setPurchaseAnimation(null);
    }, 1000);
  };

  const buyAllGames = () => {
    const allIds = VEGAN_GAMES.map((g) => g.id);
    setPurchasedGames(new Set(allIds));
    setShowInstallProgress(true);
    setInstallProgress(0);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          padding: '12px 20px',
          background: 'linear-gradient(135deg, #1b2838 0%, #2a475e 100%)',
          color: '#66c0f4',
          border: '2px solid #66c0f4',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(102, 192, 244, 0.3)',
          zIndex: 9999,
        }}
      >
        🥬 Open Steam (Vegan Edition)
      </button>
    );
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '90%',
        maxWidth: '800px',
        maxHeight: '80vh',
        background: 'linear-gradient(135deg, #1b2838 0%, #2a475e 100%)',
        border: '3px solid #66c0f4',
        borderRadius: '8px',
        padding: '24px',
        zIndex: 10000,
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
        overflow: 'auto',
        color: '#c7d5e0',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#66c0f4', fontSize: '24px' }}>
          🥬 Steam - Vegan Edition 🌱
        </h2>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#c7d5e0',
            fontSize: '24px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      {/* Vegan Credit Card Info */}
      <div
        style={{
          background: 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '20px',
          border: '2px solid #66bb6a',
        }}
      >
        <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#fff' }}>
          💳 Vegan Credit Card (No Limit!)
        </div>
        <div style={{ fontSize: '20px', color: '#fff' }}>
          Balance: {carrotBalance.toLocaleString()} 🥕 Carrots
        </div>
        <div style={{ fontSize: '12px', color: '#e8f5e9', marginTop: '4px' }}>
          ✓ 100% Plant-Based | ✓ Ethically Sourced | ✓ Auto-Refills Every Second
        </div>
      </div>

      {/* Buy All Button */}
      <button
        type="button"
        onClick={buyAllGames}
        style={{
          width: '100%',
          padding: '16px',
          background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '18px',
          fontWeight: 'bold',
          cursor: 'pointer',
          marginBottom: '20px',
          boxShadow: '0 4px 12px rgba(255, 107, 107, 0.4)',
        }}
      >
        🛒 BUY ALL GAMES (AS REQUESTED!) 🛒
      </button>

      {/* Install Progress */}
      {showInstallProgress && (
        <div style={{ marginBottom: '20px', padding: '16px', background: '#16202d', borderRadius: '8px' }}>
          <div style={{ marginBottom: '8px' }}>Installing games... 🎮</div>
          <div style={{ width: '100%', height: '24px', background: '#1b2838', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(installProgress, 100)}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #4caf50 0%, #8bc34a 100%)',
                transition: 'width 0.2s ease',
              }}
            />
          </div>
          <div style={{ marginTop: '8px', fontSize: '14px' }}>
            {installProgress < 100 ? `${Math.floor(installProgress)}% - Planting vegan bytes...` : '✓ Installation complete! 🌱'}
          </div>
        </div>
      )}

      {/* Game List */}
      <div style={{ display: 'grid', gap: '12px' }}>
        {VEGAN_GAMES.map((game) => {
          const isPurchased = purchasedGames.has(game.id);
          const isAnimating = purchaseAnimation === game.id;

          return (
            <div
              key={game.id}
              style={{
                background: isPurchased ? '#2d5016' : '#16202d',
                padding: '16px',
                borderRadius: '8px',
                border: isPurchased ? '2px solid #4caf50' : '1px solid #2a475e',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'all 0.3s ease',
                transform: isAnimating ? 'scale(1.05)' : 'scale(1)',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {game.emoji} {game.name}
                </div>
                <div style={{ fontSize: '12px', color: '#8f98a0' }}>
                  {game.veganRating}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#66c0f4' }}>
                  {game.price}
                </div>
                {isPurchased ? (
                  <div style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '14px' }}>
                    ✓ OWNED
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => buyGame(game)}
                    style={{
                      padding: '8px 16px',
                      background: '#5c7e10',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 'bold',
                    }}
                  >
                    BUY NOW
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer ASCII Art */}
      <pre
        style={{
          marginTop: '20px',
          fontSize: '10px',
          color: '#4caf50',
          textAlign: 'center',
          fontFamily: 'monospace',
        }}
      >
        {`
    🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬
    Steam (Vegan Edition) - Powered by 🥕
    Thank you chillierdavro! 
    All games purchased with 100% ethical carrots
    🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬🥬
        `}
      </pre>
    </div>
  );
};
