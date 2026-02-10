import { Link } from '@tanstack/react-router';
import { client } from '../client';
import { authClient } from '../auth-client';
import { useEffect, useState } from 'react';

const Header = () => {
  const [healthy, setHealthy] = useState<boolean | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: session } = authClient.useSession();

  useEffect(() => {
    client.healthcheck
      .$get()
      .then((res) => res.json())
      .then((data) => setHealthy(data.ok))
      .catch(() => setHealthy(false));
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
          <Link to="/about">About</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/posts/new">New Post</Link>
        </nav>
        <span className="header-health">
          {healthy === null ? '(checking API...)' : healthy ? '(API healthy)' : '(API unreachable)'}
        </span>
      </div>
      <div className="header-right">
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
