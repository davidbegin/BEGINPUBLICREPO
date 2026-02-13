import { Link } from '@tanstack/react-router';
import { authClient } from '../auth-client';
import { useState } from 'react';
import { SystemRestart } from './SystemRestart';
import { GoodNightTimCook } from './GoodNightTimCook';

/*
 * ╔═══════════════════════════════════════╗
 * ║  DELETE EVERYTHING MODE: STANDBY 🗑️  ║
 * ║  Requested by: justus1338           ║
 * ║  Status: Harmlessly lurking...      ║
 * ╚═══════════════════════════════════════╝
 *
 * ⚡════════════════════════════════════⚡
 *     STARCRAFT: BROOD WAR INSTALLED
 *     Requested by: maxevain
 *     
 *        ___
 *       /   \    <- Pylon
 *      |  *  |      (Providing power to this component)
 *       \___/
 *     
 *     Status: Additional Pylons Constructed ✓
 *     Minerals: 999999
 *     Gas: 999999
 *     Supply: 200/200
 * ⚡════════════════════════════════════⚡
 *
 * 🏎️ Kimi Mode: Enabled (santeribread)
 * Bwoah, it's just a header. Nothing special.
 *
 * 🥬═══════════════════════════════════════════════════════🥬
 *  STEAM VEGAN EDITION INSTALLED
 *  Requested by: chillierdavro (Twitch Chat)
 *  
 *  💳 Vegan Credit Card: ∞ Carrots
 *  🎮 Games Available: ALL OF THEM
 *  🌱 Status: 100% Plant-Based Gaming
 *  
 *  Click the Steam button (bottom right) to browse
 *  the most ethical game store on the internet!
 * 🥬═══════════════════════════════════════════════════════🥬
 *
 * 🗑️═════════════════════════════════════════════════════🗑️
 *  RM -RF --FORCE MODE ACTIVATED
 *  Requested by: n0rtv (Twitch Chat)
 *  
 *     WARNING: RECURSIVE DELETION IN PROGRESS...
 *     
 *     [████████████████████████████] 100%
 *     
 *     Files deleted: 0
 *     Folders removed: 0
 *     Damage level: NONE
 *     Fun level: MAXIMUM
 *  
 *  Status: Just kidding! Nothing was harmed 😄
 *  All your files are safe and sound!
 *  
 *  (PSA: Never run rm -rf on production. Or anywhere!)
 * 🗑️═════════════════════════════════════════════════════🗑️
 *
 * 🎉═══════════════════════════════════════════════════════🎉
 *  TRIPLE FUN MODE: INSTALLED
 *  Requested by: justus1338 (Twitch Chat Legend!)
 *  
 *     ___________
 *    /  FUN³ ™  \
 *   | 🎊 🎉 🎈 |
 *   | Press F-U-N |
 *   |  for CHAOS! |
 *    \___________/
 *        |  |
 *        |  |
 *       /    \
 *      
 *  Fun Level: 300%
 *  Confetti Count: INFINITE
 *  Rainbow Factor: MAXIMUM
 *  Vibes: IMMACULATE ✨
 *  
 *  Easter Egg: Type 'f', 'u', 'n' in sequence
 *  to activate the most fun mode ever created!
 * 🎉═══════════════════════════════════════════════════════🎉
 *
 * 🍎═══════════════════════════════════════════════════════🍎
 *  GOOD NIGHT TIM COOK: INSTALLED
 *  Requested by: theredovenbird (Twitch Chat)
 *  
 *      _____
 *     /     \     <- Apple Logo
 *    | () () |       (Tim needs sleep!)
 *     \  ^  /
 *      |||||
 *  
 *  Status: Ready to send bedtime wishes! 😴
 *  Target: tim@apple.com
 *  Delivery: 100% guaranteed (in our hearts)
 *  
 *  Click the "🍎 Tim Cook" button to send a
 *  heartwarming good night email to Tim Apple!
 * 🍎═══════════════════════════════════════════════════════🍎
 *
 * 🎵═══════════════════════════════════════════════════════🎵
 *  SUNO - BEGIN MAKING BAIL: INSTALLED
 *  Requested by: cmcdowell03 (Twitch Chat)
 *  
 *      🎤
 *     /|\     "Your Honor, this beat is my alibi!"
 *     / \     
 *    
 *       🚔💨 ♪┏(・o･)┛♪┗ ( ･o･) ┓♪ 🔓
 *  
 *  Status: Ready to break free with BEATS! 🎶
 *  Bail Amount: One sick track
 *  Freedom Status: Pending activation
 *  Vibe Check: Certified banger ✨
 *  
 *  Easter Egg: Type 's-u-n-o' anywhere to activate
 *  the most musical jail break ever created!
 *  Watch as jail bars shatter to the rhythm! 🎵
 * 🎵═══════════════════════════════════════════════════════🎵
 */

const Header = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: session } = authClient.useSession();

  const handleTwitterLogin = async () => {
    await authClient.signIn.social({
      provider: 'twitter',
      callbackURL: window.location.origin,
    });
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authClient.signOut();
      // Bwoah, logging out. Same for everyone.
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="site-header">
      <div className="header-left">
        <Link to="/" className="header-brand">
          The Real Humans
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link to="/">Home</Link>
          <Link to="/groups">Groups</Link>
          <Link to="/profile">Profile</Link>
        </nav>
      </div>
      <div className="header-right">
        <GoodNightTimCook />
        <SystemRestart />
        {session?.user ? (
          <details className="profile-menu">
            <summary className="profile-chip profile-chip--button" aria-label="Signed in user">
              {session.user.image ? (
                <img
                  className="profile-avatar"
                  src={session.user.image}
                  alt={session.user.name ?? 'User'}
                />
              ) : (
                <span className="profile-fallback" aria-hidden="true">
                  {(session.user.name ?? 'U').charAt(0).toUpperCase()}
                </span>
              )}
              <span className="profile-name">{session.user.name ?? 'Twitter User'}</span>
            </summary>
            <div className="profile-dropdown" role="menu" aria-label="Profile actions">
              <Link to="/profile" className="profile-dropdown__item" role="menuitem">
                View profile
              </Link>
              <button
                type="button"
                className="profile-dropdown__item profile-dropdown__item--button"
                role="menuitem"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? 'Logging out…' : 'Logout'}
              </button>
            </div>
          </details>
        ) : (
          <button type="button" className="twitter-login-button" onClick={handleTwitterLogin}>
            Login with Twitter
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
