import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';

type ProfileCardProps = {
  name: string | null | undefined;
  id: string;
  image?: string | null;
  handle?: string;
  followerCount?: number;
  followingCount?: number;
  /** When set, follower/following counts become links to these paths */
  followersHref?: string;
  followingHref?: string;
  action?: ReactNode;
};

const ProfileCard = ({
  name,
  id,
  image,
  handle,
  followerCount,
  followingCount,
  followersHref,
  followingHref,
  action,
}: ProfileCardProps) => {
  return (
    <div className="profile-card">
      <div className="profile-card__media">
        <div className="profile-card__avatar">
          {image ? (
            <img src={image} alt={name ?? 'Profile'} className="profile-card__img" />
          ) : (
            <span className="profile-card__initial" aria-hidden="true">
              {(name ?? 'U').charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        {action ? <div className="profile-card__action">{action}</div> : null}
      </div>
      <dl className="profile-details">
        <div className="profile-detail">
          <dt>Name</dt>
          <dd>{name ?? '—'}</dd>
        </div>
        {handle ? (
          <div className="profile-detail">
            <dt>Handle</dt>
            <dd>@{handle}</dd>
          </div>
        ) : null}
        <div className="profile-detail">
          <dt>ID</dt>
          <dd className="profile-detail__id">{id}</dd>
        </div>
        {typeof followerCount === 'number' ? (
          <div className="profile-detail">
            <dt>Followers</dt>
            <dd>
              {followersHref ? (
                <Link to={followersHref} className="profile-detail__link">
                  {followerCount}
                </Link>
              ) : (
                followerCount
              )}
            </dd>
          </div>
        ) : null}
        {typeof followingCount === 'number' ? (
          <div className="profile-detail">
            <dt>Following</dt>
            <dd>
              {followingHref ? (
                <Link to={followingHref} className="profile-detail__link">
                  {followingCount}
                </Link>
              ) : (
                followingCount
              )}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
};

export default ProfileCard;
