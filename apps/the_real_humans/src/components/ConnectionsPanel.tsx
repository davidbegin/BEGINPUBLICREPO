import { useEffect, useMemo, useState } from 'react';
import type { FriendListItem } from '@real-humans/domain/friends';

type ConnectionsTab = 'mutuals' | 'followers' | 'following';

type ConnectionsPanelProps = {
  open: boolean;
  initialTab: ConnectionsTab;
  mode: 'browse' | 'pick-top-friend';
  mutuals: FriendListItem[];
  followers: FriendListItem[];
  following: FriendListItem[];
  topFriendIds: string[];
  topFriendsFull: boolean;
  onClose: () => void;
  onAddTopFriend: (userId: string) => Promise<void>;
  busy: boolean;
};

function tabTitle(tab: ConnectionsTab): string {
  if (tab === 'mutuals') {
    return 'Mutuals';
  }

  if (tab === 'followers') {
    return 'Followers';
  }

  return 'Following';
}

function getInitial(name: string | null): string {
  if (!name) {
    return '?';
  }

  return name.charAt(0).toUpperCase();
}

export default function ConnectionsPanel({
  open,
  initialTab,
  mode,
  mutuals,
  followers,
  following,
  topFriendIds,
  topFriendsFull,
  onClose,
  onAddTopFriend,
  busy,
}: ConnectionsPanelProps) {
  const [tab, setTab] = useState<ConnectionsTab>(initialTab);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [initialTab, open]);

  const activeList = useMemo(() => {
    if (tab === 'mutuals') {
      return mutuals;
    }

    if (tab === 'followers') {
      return followers;
    }

    return following;
  }, [followers, following, mutuals, tab]);

  if (!open) {
    return null;
  }

  const canPickFromTab = mode === 'pick-top-friend' && tab === 'mutuals' && !topFriendsFull;

  return (
    <div className="connections-panel" role="dialog" aria-modal="true" aria-label="Connections">
      <div className="connections-panel__backdrop" onClick={onClose} aria-hidden="true" />
      <section className="connections-panel__content">
        <header className="connections-panel__header">
          <div>
            <h2 className="connections-panel__title">{mode === 'pick-top-friend' ? 'Pick a top friend' : 'Your network'}</h2>
            <p className="connections-panel__subtitle">
              {mode === 'pick-top-friend'
                ? 'You can only add people who follow you and who you follow back.'
                : 'Use this same view to explore mutuals, followers, and following.'}
            </p>
          </div>
          <button type="button" className="connections-panel__close" onClick={onClose}>
            Close
          </button>
        </header>

        <div className="connections-panel__tabs" role="tablist" aria-label="Connection types">
          {(['mutuals', 'followers', 'following'] as const).map((nextTab) => (
            <button
              key={nextTab}
              type="button"
              role="tab"
              aria-selected={tab === nextTab}
              className="connections-panel__tab"
              data-active={tab === nextTab}
              onClick={() => setTab(nextTab)}
            >
              {tabTitle(nextTab)}
            </button>
          ))}
        </div>

        <ul className="connections-panel__list">
          {activeList.length === 0 ? (
            <li className="connections-panel__empty">No {tabTitle(tab).toLowerCase()} yet.</li>
          ) : null}
          {activeList.map((person) => {
            const alreadyTopFriend = topFriendIds.includes(person.userId);
            const canAdd = canPickFromTab && !alreadyTopFriend;

            return (
              <li key={person.userId} className="connections-panel__item">
                <div className="connections-panel__person">
                  <div className="connections-panel__avatar">
                    {person.image ? (
                      <img src={person.image} alt={person.name ?? 'Profile'} className="connections-panel__img" />
                    ) : (
                      <span className="connections-panel__initial" aria-hidden="true">
                        {getInitial(person.name)}
                      </span>
                    )}
                  </div>
                  <div className="connections-panel__identity">
                    <p className="connections-panel__name">{person.name ?? 'Unknown user'}</p>
                    <p className="connections-panel__meta">
                      {person.handle ? `@${person.handle}` : person.userId}
                    </p>
                  </div>
                </div>

                {mode === 'pick-top-friend' ? (
                  alreadyTopFriend ? (
                    <span className="connections-panel__badge">In Top 4</span>
                  ) : (
                    <button
                      type="button"
                      className="post-form__submit"
                      disabled={!canAdd || busy}
                      onClick={() => onAddTopFriend(person.userId)}
                    >
                      Add
                    </button>
                  )
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
