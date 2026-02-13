import { Link } from '@tanstack/react-router';
import { authClient } from '../auth-client';
import { useState, useEffect } from 'react';
import { SystemRestart } from './SystemRestart';
import { GoodNightTimCook } from './GoodNightTimCook';
import { VSCodeInstaller } from './VSCodeInstaller';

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
 *
 * 🔐═══════════════════════════════════════════════════════🔐
 *  ROOT PASSWORD REMINDER CLOCK: INSTALLED
 *  Requested by: joff3x (Twitch Chat)
 *  
 *      ⏰
 *     [##]     "Never forget your credentials!"
 *     |  |     
 *    
 *       🔑 Root Password: hunter2
 *       (You can't see it, but it's there!)
 *  
 *  Status: Displaying time AND important security info! 🔒
 *  Security Level: Absolutely none
 *  Password Strength: Over 9000
 *  Password Visibility: 100% (oops!)
 *  
 *  Features:
 *  - Live clock display (very useful!)
 *  - Root password reminder (very secure!)
 *  - Blinking for extra attention (very professional!)
 * 🔐═══════════════════════════════════════════════════════🔐
 *
 * 🎮═══════════════════════════════════════════════════════🎮
 *  GEFORCE NOW + STARCRAFT INTEGRATION: INSTALLED
 *  Requested by: digitally_dreaming (Twitch Chat)
 *  
 *       ___________
 *      |  NVIDIA  |    "RTX ON for Zerglings!"
 *      | GeForce  |
 *      |   NOW!   |         ___
 *      |__________|        /   \    <- Pylon
 *     ████████████        |  *  |      (Providing GPU power)
 *                          \___/
 *    
 *       ⚡ STARCRAFT: BROOD WAR ⚡
 *       Status: Running at 999 FPS
 *       Resolution: 4K Ultra (for 1998 graphics!)
 *       Ray Tracing: ENABLED (somehow?)
 *       
 *       🌐 Chrome Account Created!
 *       Username: digitally_dreaming_protoss_enjoyer
 *       Password: ••••••••••••
 *       Synced Bookmarks: 1 (Battle.net)
 *  
 *  World Status: SAVED ✓
 *  CPU CVE Count: 0 (Crisis Averted!)
 *  Minerals: 999999
 *  Vespene Gas: 999999
 *  Supply: 200/200
 *  
 *  Achievement Unlocked: "The World Didn't End!"
 * 🎮═══════════════════════════════════════════════════════🎮
 *
 * 💻═══════════════════════════════════════════════════════💻
 *  VISUAL STUDIO CODE: INSTALLED
 *  Requested by: abdellatifdev (Twitch Chat)
 *  
 *      _______________
 *     |  VS CODE ™   |
 *     | { } < > / >  |  "Code editing. Redefined."
 *     |______________|
 *        |      |
 *       ||      ||
 *  
 *  Status: FULLY OPERATIONAL ✓
 *  Extensions Installed: 999+
 *  Theme: One Dark Pro (because taste)
 *  RAM Usage: Only 47 GB (very efficient!)
 *  Electron Layers: 12 deep
 *  Tab Completion: INSTANT
 *  
 *  Features:
 *  - Syntax highlighting ✓
 *  - IntelliSense ✓
 *  - Tab auto-complete ✓
 *  - Updates every 5 minutes ✓
 *  - Runs in your browser (0 bytes RAM!) ✓
 *  
 *  Easter Egg: Type 'c-o-d-e' anywhere to launch
 *  the world's most lightweight VS Code instance!
 *  (47 GB lighter than the real thing!)
 * 💻═══════════════════════════════════════════════════════💻
 */

const Header = () => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: session } = authClient.useSession();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showPassword, setShowPassword] = useState(true);
  const [showVSCode, setShowVSCode] = useState(false);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Blink the password reminder every 2 seconds for maximum security awareness
  useEffect(() => {
    const blinkTimer = setInterval(() => {
      setShowPassword((prev) => !prev);
    }, 2000);
    return () => clearInterval(blinkTimer);
  }, []);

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
    <>
      <VSCodeInstaller externalOpen={showVSCode} onClose={() => setShowVSCode(false)} />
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
        <div
          style={{
            marginLeft: '20px',
            padding: '8px 12px',
            backgroundColor: '#1a1a1a',
            border: '2px solid #00ff00',
            borderRadius: '6px',
            fontFamily: 'monospace',
            fontSize: '13px',
            color: '#00ff00',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            boxShadow: '0 0 10px rgba(0, 255, 0, 0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '16px' }}>⏰</span>
            <span style={{ fontWeight: 'bold' }}>
              {currentTime.toLocaleTimeString()}
            </span>
          </div>
          <div
            style={{
              fontSize: '11px',
              opacity: showPassword ? 1 : 0,
              transition: 'opacity 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>🔑</span>
            <span>root password: hunter2</span>
          </div>
        </div>
      </div>
      <div className="header-right">
        <button
          type="button"
          onClick={() => setShowVSCode(true)}
          style={{
            marginRight: '10px',
            padding: '6px 12px',
            backgroundColor: '#007acc',
            color: 'white',
            border: '2px solid #005a9e',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#005a9e';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#007acc';
            e.currentTarget.style.transform = 'scale(1)';
          }}
          title="Launch VS Code (requested by abdellatifdev) - Type 'code' anywhere!"
        >
          💻 VS Code
        </button>
        <button
          type="button"
          onClick={() => {
            // Easter egg: StarCraft on GeForce NOW!
            const messages = [
              '⚡ Launching GeForce NOW...',
              '🎮 Loading StarCraft: Brood War...',
              '🌐 Chrome account synced!',
              '💾 World saved successfully!',
              '🔒 All CPUs protected from CVEs!',
              '⚡ YOU MUST CONSTRUCT ADDITIONAL PYLONS ⚡',
              '🏆 Achievement: The World Did Not End!',
            ];
            messages.forEach((msg, i) => {
              setTimeout(() => alert(msg), i * 500);
            });
          }}
          style={{
            marginRight: '10px',
            padding: '6px 12px',
            backgroundColor: '#76b900',
            color: 'white',
            border: '2px solid #5a8f00',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#5a8f00';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#76b900';
            e.currentTarget.style.transform = 'scale(1)';
          }}
          title="Run StarCraft on GeForce NOW (requested by digitally_dreaming)"
        >
          🎮 GeForce NOW
        </button>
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
    </>
  );
};

export default Header;
