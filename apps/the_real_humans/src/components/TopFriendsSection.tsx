import type { TopFriendListItem } from '@real-humans/domain/friends';

type TopFriendsSectionProps = {
  topFriends: TopFriendListItem[];
  onOpenAddPanel: () => void;
  onRemove: (userId: string) => Promise<void>;
  onMoveUp: (index: number) => Promise<void>;
  onMoveDown: (index: number) => Promise<void>;
  busy: boolean;
};

function getInitial(name: string | null): string {
  if (!name) {
    return '?';
  }

  return name.charAt(0).toUpperCase();
}

export default function TopFriendsSection({
  topFriends,
  onOpenAddPanel,
  onRemove,
  onMoveUp,
  onMoveDown,
  busy,
}: TopFriendsSectionProps) {
  const slots = [0, 1, 2, 3].map((index) => topFriends[index] ?? null);

  return (
    <section className="top-friends">
      <header className="top-friends__header">
        <h2 className="top-friends__title">Top 4 friends</h2>
        <p className="top-friends__subtitle">
          Build your inner circle. Add from mutuals only, then reorder to reflect your real top 4.
        </p>
      </header>

      <ol className="top-friends__grid">
        {slots.map((slot, index) => (
          <li key={`top-friend-slot-${index + 1}`} className="top-friends__slot">
            <p className="top-friends__rank">#{index + 1}</p>
            {slot ? (
              <>
                <div className="top-friends__person">
                  <div className="top-friends__avatar">
                    {slot.image ? (
                      <img src={slot.image} alt={slot.name ?? 'Profile'} className="top-friends__img" />
                    ) : (
                      <span className="top-friends__initial" aria-hidden="true">
                        {getInitial(slot.name)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="top-friends__name">{slot.name ?? 'Unknown user'}</p>
                    <p className="top-friends__meta">{slot.handle ? `@${slot.handle}` : slot.userId}</p>
                  </div>
                </div>
                <div className="top-friends__actions">
                  <button
                    type="button"
                    className="top-friends__button"
                    disabled={busy || index === 0}
                    onClick={() => onMoveUp(index)}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="top-friends__button"
                    disabled={busy || index >= topFriends.length - 1}
                    onClick={() => onMoveDown(index)}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="top-friends__button top-friends__button--danger"
                    disabled={busy}
                    onClick={() => onRemove(slot.userId)}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="top-friends__add"
                disabled={busy || topFriends.length >= 4}
                onClick={onOpenAddPanel}
              >
                + Add from mutuals
              </button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
