import { describe, expect, it } from 'vitest';
import { env } from 'cloudflare:test';

describe('DurableGroup', () => {
  it('creates open invite group metadata', async () => {
    const groupId = `group-open-${crypto.randomUUID()}`;
    const stub = env.DURABLE_GROUP.getByName(groupId);

    const meta = await stub.createGroup({
      groupId,
      type: 'open_invite',
      name: 'Builders',
      ownerUserId: 'user-001',
      description: 'People building together',
    });

    expect(meta.groupId).toBe(groupId);
    expect(meta.type).toBe('open_invite');
    expect(meta.name).toBe('Builders');
    expect(meta.ownerUserId).toBe('user-001');
  });

  it('supports manual join and leave', async () => {
    const groupId = `group-manual-${crypto.randomUUID()}`;
    const stub = env.DURABLE_GROUP.getByName(groupId);
    await stub.createGroup({
      groupId,
      type: 'open_invite',
      name: 'Manual Group',
      ownerUserId: 'owner-001',
    });

    expect(await stub.addMember('user-001', 'manual')).toBe(true);
    expect(await stub.addMember('user-001', 'manual')).toBe(false);
    expect(await stub.hasMember('user-001')).toBe(true);
    expect(await stub.getMemberCount()).toBe(1);
    expect(await stub.removeMember('user-001')).toBe(true);
    expect(await stub.removeMember('user-001')).toBe(false);
    expect(await stub.getMemberCount()).toBe(0);
  });

  it('replaces formula members without touching manual members', async () => {
    const groupId = `group-formula-${crypto.randomUUID()}`;
    const stub = env.DURABLE_GROUP.getByName(groupId);
    await stub.createGroup({
      groupId,
      type: 'formula',
      name: 'Formula Group',
      formula: 'true',
    });

    await stub.addMember('owner-001', 'manual');
    await stub.replaceFormulaMembers(['user-a', 'user-b']);
    let members = await stub.listMembers();
    expect(members.map((m) => `${m.userId}:${m.source}`).sort()).toEqual([
      'owner-001:manual',
      'user-a:formula',
      'user-b:formula',
    ]);

    await stub.replaceFormulaMembers(['user-b']);
    members = await stub.listMembers();
    expect(members.map((m) => `${m.userId}:${m.source}`).sort()).toEqual([
      'owner-001:manual',
      'user-b:formula',
    ]);
  });

  it('tracks invitation lifecycle for exclusive groups', async () => {
    const groupId = `group-exclusive-${crypto.randomUUID()}`;
    const stub = env.DURABLE_GROUP.getByName(groupId);
    await stub.createGroup({
      groupId,
      type: 'exclusive',
      name: 'Exclusive Group',
      ownerUserId: 'owner-001',
    });

    const firstInvite = await stub.inviteMember('user-123', 'admin-001');
    expect(firstInvite).toEqual({ invited: true, status: 'pending' });

    const reinvitePending = await stub.inviteMember('user-123', 'admin-002');
    expect(reinvitePending).toEqual({ invited: false, status: 'pending' });

    const accepted = await stub.acceptInvitation('user-123');
    expect(accepted.accepted).toBe(true);
    expect(await stub.hasMember('user-123')).toBe(true);

    const rejectAfterAccept = await stub.rejectInvitation('user-123');
    expect(rejectAfterAccept.rejected).toBe(false);

    const reinviteAfterAccept = await stub.inviteMember('user-123', 'admin-003');
    expect(reinviteAfterAccept).toEqual({ invited: true, status: 'pending' });

    const rejected = await stub.rejectInvitation('user-123');
    expect(rejected.rejected).toBe(true);
  });
});
