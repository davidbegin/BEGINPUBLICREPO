import { queryOptions } from '@tanstack/react-query';
import { getGroup, getGroupMembers, getGroups, getMyGroupInvitations } from '../client';

export const groupsQueryOptions = queryOptions({
  queryKey: ['groups'],
  queryFn: ({ signal }) => getGroups({ signal }),
  staleTime: 15_000,
});

export function groupQueryOptions(groupId: string) {
  return queryOptions({
    queryKey: ['groups', groupId],
    queryFn: ({ signal }) => getGroup(groupId, { signal }),
    staleTime: 15_000,
  });
}

export function groupMembersQueryOptions(groupId: string) {
  return queryOptions({
    queryKey: ['groups', groupId, 'members'],
    queryFn: ({ signal }) => getGroupMembers(groupId, { signal }),
    staleTime: 10_000,
  });
}

export const myGroupInvitationsQueryOptions = queryOptions({
  queryKey: ['groups', 'invitations', 'me'],
  queryFn: ({ signal }) => getMyGroupInvitations({ signal }),
  staleTime: 10_000,
});
