import { Link } from '@tanstack/react-router';
import { client } from '../client';
import { authClient } from '../auth-client';
import { useEffect, useState } from 'react';

const Header = () => {
  const [healthy, setHealthy] = useState<boolean | null>(null);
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
          <div className="profile-chip" aria-label="Signed in user">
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
          </div>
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
