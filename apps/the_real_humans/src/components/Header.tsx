import { client } from "../client";
import { useEffect, useState } from 'react';

const Header = () => {
  const [healthy, setHealthy] = useState<boolean | null>(null);

  useEffect(() => {
    client.healthcheck
      .$get()
      .then((res) => res.json())
      .then((data) => setHealthy(data.ok))
      .catch(() => setHealthy(false));
  }, []);

  return (
    <header className="site-header">
      The Real Humans
      <span className="ml-2 text-sm">
        {healthy === null ? '(checking API...)' : healthy ? '(API healthy)' : '(API unreachable)'}
      </span>
    </header>
  );
};

export default Header;
