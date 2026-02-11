import { useMemo, useState } from 'react';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createFormulaGroup,
  fetchFormulaGroups,
  fetchGroupInvitations,
  inviteGroupMember,
} from '~/server-fns/groups';

export const Route = createFileRoute('/groups')({
  component: GroupsPage,
  errorComponent: ({ error }) => (
    <div className="error-banner">Failed to load groups: {error.message}</div>
  ),
});

function GroupsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formula, setFormula] = useState('followerCount >= 100 && postCount >= 10');
  const [inviteGroupId, setInviteGroupId] = useState('');
  const [inviteeUserId, setInviteeUserId] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'groups', 'formula'],
    queryFn: () => fetchFormulaGroups(),
  });
  const { data: invitationData } = useQuery({
    queryKey: ['admin', 'groups', 'invitations', inviteGroupId],
    queryFn: () => fetchGroupInvitations({ data: { groupId: inviteGroupId } }),
    enabled: inviteGroupId.trim().length > 0,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createFormulaGroup({
        data: {
          name,
          description: description.trim() ? description : undefined,
          formula,
        },
      }),
    onSuccess: () => {
      setName('');
      setDescription('');
      setLocalError(null);
      queryClient.invalidateQueries({ queryKey: ['admin', 'groups', 'formula'] });
    },
    onError: (mutationError) => {
      setLocalError(mutationError.message);
    },
  });

  const inviteMutation = useMutation({
    mutationFn: () =>
      inviteGroupMember({
        data: {
          groupId: inviteGroupId,
          inviteeUserId,
        },
      }),
    onSuccess: () => {
      setInviteeUserId('');
      queryClient.invalidateQueries({ queryKey: ['admin', 'groups', 'invitations', inviteGroupId] });
    },
    onError: (mutationError) => {
      setLocalError(mutationError.message);
    },
  });

  const formulaCount = useMemo(() => data?.groups.length ?? 0, [data]);

  return (
    <>
      <div className="page-header">
        <h2 className="page-title">Group Rules</h2>
        <span className="badge badge--info">{formulaCount} Formula Groups</span>
      </div>

      {error ? <div className="error-banner">{error.message}</div> : null}
      {localError ? <div className="error-banner">{localError}</div> : null}

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card__label" style={{ marginBottom: '12px' }}>
          Create Formula Group
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setLocalError(null);
            createMutation.mutate();
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Group name (e.g. Power Users)"
            required
            minLength={3}
            maxLength={80}
          />
          <input
            className="input"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description (optional)"
            maxLength={500}
          />
          <textarea
            className="input"
            value={formula}
            onChange={(event) => setFormula(event.target.value)}
            placeholder='followerCount >= 100 && lower(handle) startsWith "dev"'
            rows={4}
            required
            style={{ resize: 'vertical', fontFamily: 'var(--font-mono)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
              Supported: &&, ||, !, ==, &gt;=, contains, startsWith, len(), lower(), upper(), abs()
            </span>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Rule'}
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="card__label" style={{ marginBottom: '12px' }}>
          Invite to Exclusive Group
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setLocalError(null);
            inviteMutation.mutate();
          }}
          style={{ display: 'grid', gap: '10px' }}
        >
          <input
            className="input"
            value={inviteGroupId}
            onChange={(event) => setInviteGroupId(event.target.value)}
            placeholder="Exclusive group ID"
            required
          />
          <input
            className="input"
            value={inviteeUserId}
            onChange={(event) => setInviteeUserId(event.target.value)}
            placeholder="Invitee user ID"
            required
          />
          <button type="submit" className="btn btn--primary" disabled={inviteMutation.isPending}>
            {inviteMutation.isPending ? 'Inviting...' : 'Invite User'}
          </button>
        </form>
        {inviteGroupId && invitationData ? (
          <div style={{ marginTop: '12px', color: 'var(--text-muted)', fontSize: '12px' }}>
            Pending invitations for this group:{' '}
            {
              invitationData.potentialMembers.filter((member) => member.status === 'pending')
                .length
            }
          </div>
        ) : null}
      </div>

      {isLoading ? (
        <div className="loader">Loading formula groups...</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Rule</th>
                <th>Members</th>
                <th>Version</th>
                <th>Status</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!data || data.groups.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty">
                    No formula groups yet.
                  </td>
                </tr>
              ) : (
                data.groups.map((group) => (
                  <tr
                    key={group.groupId}
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      navigate({
                        to: '/group/$groupId',
                        params: { groupId: group.groupId },
                      })
                    }
                  >
                    <td>
                      <Link
                        to="/group/$groupId"
                        params={{ groupId: group.groupId }}
                        className="admin-table__link"
                        style={{ fontWeight: 600 }}
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        {group.name}
                      </Link>
                      {group.description ? (
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                          {group.description}
                        </div>
                      ) : null}
                    </td>
                    <td style={{ maxWidth: '520px' }}>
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
                    </td>
                    <td>{group.memberCount}</td>
                    <td>v{group.formulaVersion}</td>
                    <td>
                      <span
                        className={group.status === 'active' ? 'badge badge--success' : 'badge badge--danger'}
                      >
                        {group.status}
                      </span>
                    </td>
                    <td>{new Date(group.updatedAt).toLocaleString()}</td>
                    <td>
                      <Link
                        to="/group/$groupId"
                        params={{ groupId: group.groupId }}
                        className="admin-table__link"
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
