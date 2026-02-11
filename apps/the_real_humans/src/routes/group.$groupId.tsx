import { Link, createFileRoute, useRouter } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { groupMembersQueryOptions, groupQueryOptions } from '../queries/groups';

export const Route = createFileRoute('/group/$groupId')({
  loader: async ({ context, params }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(groupQueryOptions(params.groupId)),
      context.queryClient.ensureQueryData(groupMembersQueryOptions(params.groupId)),
    ]);
  },
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading group...</p>
    </main>
  ),
  errorComponent: GroupDetailRouteError,
  component: GroupDetailPage,
});

function GroupDetailRouteError(props: { error: Error }) {
  const router = useRouter();

  return (
    <main className="page-main">
      <h1 className="page-title">Group</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
          Retry
        </button>
        <Link to="/groups" className="profile-link" style={{ marginTop: 0 }}>
          Back to groups
        </Link>
      </div>
    </main>
  );
}

function GroupDetailPage() {
  const { groupId } = Route.useParams();
  const { data: groupData } = useSuspenseQuery(groupQueryOptions(groupId));
  const { data: membersData } = useSuspenseQuery(groupMembersQueryOptions(groupId));

  const { group } = groupData;
  const typeLabel =
    group.type === 'open_invite' ? 'Open invite' : group.type === 'exclusive' ? 'Exclusive' : 'Formula';

  return (
    <main className="page-main">
      <h1 className="page-title">{group.name}</h1>
      <p className="group-card__meta">
        {typeLabel} - {group.memberCount} member{group.memberCount === 1 ? '' : 's'}
      </p>
      <p className="group-card__description">{group.description ?? 'No description provided.'}</p>

      <dl className="profile-details" style={{ marginTop: '1rem' }}>
        <div className="profile-detail">
          <dt>Group ID</dt>
          <dd className="profile-detail__id">{group.groupId}</dd>
        </div>
        <div className="profile-detail">
          <dt>Status</dt>
          <dd>{group.status}</dd>
        </div>
        <div className="profile-detail">
          <dt>Updated</dt>
          <dd>{new Date(group.updatedAt).toLocaleString()}</dd>
        </div>
      </dl>

      <section style={{ marginTop: '1.5rem' }}>
        <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
          Members ({membersData.members.length})
        </h2>
        {membersData.members.length === 0 ? (
          <p className="page-text page-text--muted">No members yet.</p>
        ) : (
          <ul className="group-list" aria-label="Group members">
            {membersData.members.map((member) => (
              <li key={member.userId} className="group-card">
                <h3 className="group-card__title">{member.userId}</h3>
                <p className="group-card__meta">
                  Source: {member.source} - Joined {new Date(member.joinedAt).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Link to="/groups" className="profile-link">
        ← Back to groups
      </Link>
    </main>
  );
}
