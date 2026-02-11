type ProfileCardProps = {
  name: string | null | undefined;
  id: string;
  image?: string | null;
  handle?: string;
};

const ProfileCard = ({ name, id, image, handle }: ProfileCardProps) => {
  return (
    <div className="profile-card">
      <div className="profile-card__avatar">
        {image ? (
          <img src={image} alt={name ?? 'Profile'} className="profile-card__img" />
        ) : (
          <span className="profile-card__initial" aria-hidden="true">
            {(name ?? 'U').charAt(0).toUpperCase()}
          </span>
        )}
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
      </dl>
    </div>
  );
};

export default ProfileCard;
