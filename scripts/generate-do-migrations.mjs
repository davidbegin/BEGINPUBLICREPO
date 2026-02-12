import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const doRoot = path.join(repoRoot, 'apps', 'api', 'src', 'do');

async function listDoDirs(rootDir) {
  const entries = await readdir(rootDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(rootDir, entry.name));
}

function migrationVarName(index) {
  return `m${String(index).padStart(4, '0')}`;
}

async function writeMigrationsTsForDo(doDir) {
  const drizzleDir = path.join(doDir, 'drizzle');
  const migrationsDir = path.join(drizzleDir, 'migrations');
  const journalPath = path.join(migrationsDir, 'meta', '_journal.json');

  try {
    const migrationsStats = await stat(migrationsDir);
    if (!migrationsStats.isDirectory()) {
      return;
    }
  } catch {
    return;
  }

  const journalRaw = await readFile(journalPath, 'utf8');
  const journal = JSON.parse(journalRaw);
  const entries = Array.isArray(journal.entries) ? journal.entries : [];

  const migrationNames = [];
  const imports = ['import journal from "./migrations/meta/_journal.json";'];

  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index];
    if (!entry || typeof entry.tag !== 'string') {
      continue;
    }

    const sqlFilename = `${entry.tag}.sql`;
    const sqlPath = path.join(migrationsDir, sqlFilename);
    const sqlStats = await stat(sqlPath);
    if (!sqlStats.isFile()) {
      throw new Error(`Expected SQL migration file at: ${sqlPath}`);
    }

    const varName = migrationVarName(index);
    migrationNames.push(varName);
    imports.push(`import ${varName} from "./migrations/${sqlFilename}";`);
  }

  const migrationsObject = migrationNames.length
    ? migrationNames.map((name) => `    ${name},`).join('\n')
    : '';
  const migrationsTsContents = `${imports.join('\n')}

export default {
  journal,
  migrations: {
${migrationsObject}
  },
};
`;

  const outputPath = path.join(drizzleDir, 'migrations.ts');
  await writeFile(outputPath, migrationsTsContents, 'utf8');
  console.log(`Wrote ${path.relative(repoRoot, outputPath)}`);
}

async function main() {
  const doDirs = await listDoDirs(doRoot);
  await Promise.all(doDirs.map((doDir) => writeMigrationsTsForDo(doDir)));
}

await main();
