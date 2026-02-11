import type { Group } from '@real-humans/domain/groups';
import type { GroupRecord } from './group-db';

export function mapGroupRecordToContract(record: GroupRecord): Group {
  return {
    groupId: record.id,
    type: record.type,
    status: record.status,
    name: record.name,
    description: record.description,
    ownerUserId: record.ownerUserId,
    formulaVersion: record.type === 'formula' ? record.formulaVersion : null,
    createdAt: record.createdAt ? record.createdAt.getTime() : 0,
    updatedAt: record.updatedAt ? record.updatedAt.getTime() : 0,
    memberCount: record.memberCount,
  };
}
