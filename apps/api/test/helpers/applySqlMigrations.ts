export async function applySqlMigrations(
  db: D1Database,
  migrations: readonly string[],
): Promise<void> {
  for (const migration of migrations) {
    const statements = migration
      .split('--> statement-breakpoint')
      .map((statement) => statement.trim())
      .filter((statement) => statement.length > 0);

    for (const statement of statements) {
      await db.prepare(statement).run();
    }
  }
}
