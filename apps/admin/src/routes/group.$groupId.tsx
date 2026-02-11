import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { fetchFormulaGroups, fetchGroupInvitations } from '~/server-fns/groups';

export const Route = createFileRoute('/group/$groupId')({
  component: GroupDetailPage,
  errorComponent: ({ error }) => (
    <div className="error-banner">Failed to load group: {error.message}</div>
  ),
});

function GroupDetailPage() {
  const { groupId } = Route.useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'groups', 'formula'],
    queryFn: () => fetchFormulaGroups(),
  });

  const {
    data: invitationData,
    isLoading: isInvitationsLoading,
    error: invitationsError,
  } = useQuery({
    queryKey: ['admin', 'groups', 'invitations', groupId],
    queryFn: () => fetchGroupInvitations({ data: { groupId } }),
  });

  if (isLoading) {
    return <div className="loader">Loading group...</div>;
  }

  if (error) {
    return <div className="error-banner">{error.message}</div>;
  }

  const group = data?.groups.find((item) => item.groupId === groupId);

  if (!group) {
    return (
      <>
        <div className="page-header">
          <h2 className="page-title">Group Detail</h2>
          <Link to="/groups" className="btn btn--ghost btn--sm">
            Back to Groups
          </Link>
        </div>
        <div className="empty">Group not found.</div>
      </>
    );
  }

  const pendingInvitations =
    invitationData?.potentialMembers.filter((member) => member.status === 'pending') ?? [];

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Group Detail</h2>
        <Link to="/groups" className="btn btn--ghost btn--sm">
          Back to Groups
        </Link>
      </div>

      {invitationsError ? <div className="error-banner">{invitationsError.message}</div> : null}

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="detail-row">
          <span className="detail-row__label">Name</span>
          <span className="detail-row__value">{group.name}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Group ID</span>
          <span className="detail-row__value">{group.groupId}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Members</span>
          <span className="detail-row__value">{group.memberCount}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Formula Version</span>
          <span className="detail-row__value">v{group.formulaVersion}</span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Status</span>
          <span className="detail-row__value">
            <span className={group.status === 'active' ? 'badge badge--success' : 'badge badge--danger'}>
              {group.status}
            </span>
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-row__label">Updated</span>
          <span className="detail-row__value">{new Date(group.updatedAt).toLocaleString()}</span>
        </div>
        {group.description ? (
          <div className="detail-row">
            <span className="detail-row__label">Description</span>
            <span className="detail-row__value">{group.description}</span>
          </div>
        ) : null}
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card__label" style={{ marginBottom: '8px' }}>
          Formula
        </div>
        <code
          style={{
            color: 'var(--text-primary)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
          }}
        >
          {group.formula}
        </code>
      </div>

      <div className="card">
        <div className="card__label" style={{ marginBottom: '8px' }}>
          Pending Invitations
        </div>
        {isInvitationsLoading ? (
          <div className="loader">Loading invitations...</div>
        ) : pendingInvitations.length === 0 ? (
          <div className="empty">No pending invitations.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Invitee User ID</th>
                  <th>Inviter User ID</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {pendingInvitations.map((invitation) => (
                  <tr key={invitation.userId}>
                    <td>{invitation.userId}</td>
                    <td>{invitation.inviterUserId}</td>
                    <td>{new Date(invitation.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
