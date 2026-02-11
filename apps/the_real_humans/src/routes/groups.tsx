import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Link, createFileRoute, useRouter } from '@tanstack/react-router';
import { acceptGroupInvitation, rejectGroupInvitation } from '../client';
import { groupsQueryOptions, myGroupInvitationsQueryOptions } from '../queries/groups';

export const Route = createFileRoute('/groups')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(groupsQueryOptions),
      context.queryClient.ensureQueryData(myGroupInvitationsQueryOptions),
    ]);
  },
  pendingComponent: () => (
    <main className="page-main">
      <p className="page-text">Loading groups...</p>
    </main>
  ),
  errorComponent: GroupsRouteError,
  component: GroupsPage,
});

function GroupsRouteError(props: { error: Error }) {
  const router = useRouter();

  return (
    <main className="page-main">
      <h1 className="page-title">Groups</h1>
      <p className="page-text page-text--muted">{props.error.message}</p>
      <button type="button" className="post-form__submit" onClick={() => router.invalidate()}>
        Retry
      </button>
    </main>
  );
}

function GroupsPage() {
  const queryClient = useQueryClient();
  const { data } = useSuspenseQuery(groupsQueryOptions);
  const { data: invitationData } = useSuspenseQuery(myGroupInvitationsQueryOptions);

  const acceptMutation = useMutation({
    mutationFn: (groupId: string) => acceptGroupInvitation(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', 'invitations', 'me'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (groupId: string) => rejectGroupInvitation(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups', 'invitations', 'me'] });
    },
  });

  return (
    <main className="page-main">
      <h1 className="page-title">Groups</h1>
      <p className="page-text page-text--muted">Groups you can access right now.</p>
      {invitationData.invitations.length > 0 ? (
        <section style={{ marginBottom: '20px' }}>
          <h2 className="page-title" style={{ fontSize: '20px' }}>
            Pending invitations
          </h2>
          <ul className="group-list" aria-label="Pending group invitations">
            {invitationData.invitations.map((invitation) => (
              <li key={invitation.groupId} className="group-card">
                <h3 className="group-card__title">{invitation.groupName}</h3>
                <p className="group-card__meta">
                  {invitation.groupType === 'exclusive'
                    ? 'Exclusive'
                    : invitation.groupType === 'open_invite'
                      ? 'Open invite'
                      : 'Formula'}
                </p>
                <p className="page-text page-text--muted">
                  Invited by {invitation.inviterUserId}
                </p>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    type="button"
                    className="post-form__submit"
                    onClick={() => acceptMutation.mutate(invitation.groupId)}
                    disabled={acceptMutation.isPending || rejectMutation.isPending}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="post-form__submit"
                    onClick={() => rejectMutation.mutate(invitation.groupId)}
                    disabled={acceptMutation.isPending || rejectMutation.isPending}
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {data.groups.length === 0 ? (
        <p className="page-text page-text--muted">No groups are available yet.</p>
      ) : (
        <ul className="group-list" aria-label="Accessible groups">
          {data.groups.map((group) => (
            <li key={group.groupId} className="group-card">
              <h2 className="group-card__title">
                <Link
                  to="/group/$groupId"
                  params={{ groupId: group.groupId }}
                  className="group-card__title-link"
                >
                  {group.name}
                </Link>
              </h2>
              <p className="group-card__meta">
                {group.type === 'open_invite' ? 'Open invite' : 'Formula'} - {group.memberCount} member
                {group.memberCount === 1 ? '' : 's'}
              </p>
              <p className="group-card__description">
                {group.description ?? 'No description provided.'}
              </p>
              <Link
                to="/group/$groupId"
                params={{ groupId: group.groupId }}
                className="profile-link"
              >
                View group →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
