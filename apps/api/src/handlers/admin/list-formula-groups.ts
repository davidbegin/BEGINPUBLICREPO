import { desc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import type { AdminContext } from '../../types/admin-context';
import { group } from '../../db/schema';

export async function handleListFormulaGroups(c: AdminContext) {
  const db = drizzle(c.env.DB);
  const rows = await db
    .select({
      id: group.id,
      status: group.status,
      name: group.name,
      description: group.description,
      formula: group.formula,
      formulaVersion: group.formulaVersion,
      memberCount: group.memberCount,
      updatedAt: group.updatedAt,
      createdAt: group.createdAt,
    })
    .from(group)
    .where(eq(group.type, 'formula'))
    .orderBy(desc(group.updatedAt));

  return c.json({
    groups: rows.map((row) => ({
      groupId: row.id,
      status: row.status,
      name: row.name,
      description: row.description,
      formula: row.formula ?? '',
      formulaVersion: row.formulaVersion,
      memberCount: row.memberCount,
      updatedAt: row.updatedAt ? row.updatedAt.getTime() : 0,
      createdAt: row.createdAt ? row.createdAt.getTime() : 0,
    })),
  });
}
