import {
  devSeedAddResponseSchema,
  devSeedAttachUserResponseSchema,
  devSeedListAccountsResponseSchema,
  devSeedResetResponseSchema,
} from '../src/dev/seed-contract';

const API_ORIGIN = 'http://localhost:8787';
const ACCOUNTS_PAGE_SIZE = 250;

type ParsedAddCommand = {
  type: 'add';
  userCount: number;
};

type ParsedFriendCommand = {
  type: 'friend';
  userId: string;
  count: number;
};

type ParsedResetCommand = {
  type: 'reset';
};

type ParsedListCommand = {
  type: 'list';
};

type ParsedHelpCommand = {
  type: 'help';
};

type ParsedCommand =
  | ParsedAddCommand
  | ParsedFriendCommand
  | ParsedResetCommand
  | ParsedListCommand
  | ParsedHelpCommand;

function printHelp(): void {
  console.log('Local seed utility (localhost only)');
  console.log('');
  console.log('Commands:');
  console.log('  pnpm seed:local');
  console.log('  pnpm seed:local add <number>');
  console.log('  pnpm seed:local friend <id> <count>');
  console.log('  pnpm seed:local reset');
  console.log('  pnpm seed:local list');
  console.log('');
  console.log('add behavior:');
  console.log('  - creates <number> fake users');
  console.log('  - automatically adds random graph edges equal to 3x users created');
  console.log('');
  console.log('friend behavior:');
  console.log('  - adds <count> mutual friends for <id> (both directions)');
  console.log('');
  console.log('reset behavior:');
  console.log('  - clears seeded local data while preserving real auth accounts');
}

function parseInteger(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw new Error(`${label} must be an integer (received: ${value})`);
  }

  return parsed;
}

function parseCommand(argv: string[]): ParsedCommand {
  if (argv.length === 0) {
    return { type: 'help' };
  }

  if (argv.includes('--help') || argv.includes('-h')) {
    return { type: 'help' };
  }

  const command = argv[0];
  if (command === 'list') {
    return { type: 'list' };
  }

  if (command === 'reset') {
    return { type: 'reset' };
  }

  if (command === 'add') {
    const userCountRaw = argv[1];
    if (!userCountRaw) {
      throw new Error('Missing <number> positional argument for add command');
    }

    const userCount = parseInteger(userCountRaw, 'number');
    if (userCount <= 0) {
      throw new Error('number must be greater than 0');
    }

    return {
      type: 'add',
      userCount,
    };
  }

  if (command === 'friend') {
    const userId = argv[1];
    const countRaw = argv[2];

    if (!userId) {
      throw new Error('Missing <id> positional argument for friend command');
    }

    if (!countRaw) {
      throw new Error('Missing <count> positional argument for friend command');
    }

    const count = parseInteger(countRaw, 'count');
    if (count <= 0) {
      throw new Error('count must be greater than 0');
    }

    return {
      type: 'friend',
      userId,
      count,
    };
  }

  throw new Error(`Unknown command: ${command}`);
}

async function isServerRunningOn8787(): Promise<boolean> {
  try {
    const response = await fetch(`${API_ORIGIN}/healthcheck`, {
      method: 'GET',
    });

    if (!response.ok) {
      return false;
    }

    const payload = await response.json().catch(() => null);
    if (typeof payload !== 'object' || payload === null) {
      return false;
    }

    const okValue = Reflect.get(payload, 'ok');
    return okValue === true;
  } catch {
    return false;
  }
}

async function ensureServerRunning(): Promise<void> {
  const running = await isServerRunningOn8787();
  if (!running) {
    throw new Error(
      'No API server detected on localhost:8787. Start it first (for example: pnpm dev:server).',
    );
  }
}

async function requestJson(path: string, init: RequestInit): Promise<unknown> {
    const url = `${API_ORIGIN}${path}`
    console.log("requesting json: ", url)
  const response = await fetch(url, init);
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Request failed (${response.status}): ${details}`);
  }

  return response.json();
}

async function runAdd(command: ParsedAddCommand): Promise<void> {
  const payload = await requestJson('/api/dev/seed/add', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      userCount: command.userCount,
    }),
  });

  const parsed = devSeedAddResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error('Invalid add response shape');
  }

  const data = parsed.data;
  console.log(`Added ${String(data.summary.usersCreated)} fake users to local graph.`);
  console.log(
    `Created users: ${String(data.summary.usersCreated)} | initialized in DO: ${String(data.summary.usersInitializedInDo)}`,
  );
  console.log(
    `Random connections requested: ${String(data.summary.randomConnectionsRequested)} | created: ${String(data.summary.randomConnectionsCreated)} | healed: ${String(data.summary.randomConnectionsHealed)} | skipped: ${String(data.summary.randomConnectionsSkipped)}`,
  );
}

async function runFriend(command: ParsedFriendCommand): Promise<void> {
  const payload = await requestJson('/api/dev/seed/attach-user', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      userId: command.userId,
      followerCount: command.count,
      mutualCount: command.count,
    }),
  });

  const parsed = devSeedAttachUserResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error('Invalid friend response shape');
  }

  const data = parsed.data;
  console.log(`Added ${String(command.count)} mutual friends for ${data.target.userId}.`);
  console.log(
    `Followers created/healed/skipped: ${String(data.summary.followersCreated)}/${String(data.summary.followersHealed)}/${String(data.summary.followersSkipped)}`,
  );
  console.log(
    `Mutual edges created/healed/skipped: ${String(data.summary.mutualsCreated)}/${String(data.summary.mutualsHealed)}/${String(data.summary.mutualsSkipped)} (bidirectional)`,
  );
  console.log(
    `Target now has followers=${String(data.summary.followerCount)} and following=${String(data.summary.followingCount)}.`,
  );
}

async function runReset(): Promise<void> {
  const payload = await requestJson('/api/dev/seed/reset', {
    method: 'POST',
  });

  const parsed = devSeedResetResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error('Invalid reset response shape');
  }

  console.log('Local D1 reset complete.');
  for (const table of parsed.data.summary.tablesCleared) {
    console.log(`- ${table.table}: deleted ${String(table.deletedRows)} rows`);
  }
}

function computeConnectionCount(account: {
  followerCount: number;
  followingCount: number;
}): number {
  return account.followerCount + account.followingCount;
}

function pad(value: string, width: number): string {
  if (value.length >= width) {
    return value;
  }

  return `${' '.repeat(width - value.length)}${value}`;
}

async function runList(): Promise<void> {
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;
  const accounts: Array<{
    userId: string;
    handle: string | null;
    followerCount: number;
    followingCount: number;
  }> = [];

  while (offset < total) {
    const payload = await requestJson(
      `/api/dev/seed/accounts?limit=${String(ACCOUNTS_PAGE_SIZE)}&offset=${String(offset)}`,
      {
        method: 'GET',
      },
    );

    const parsed = devSeedListAccountsResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new Error('Invalid list response shape');
    }

    total = parsed.data.paging.total;
    for (const account of parsed.data.accounts) {
      accounts.push({
        userId: account.userId,
        handle: account.handle,
        followerCount: account.followerCount,
        followingCount: account.followingCount,
      });
    }

    if (parsed.data.accounts.length === 0) {
      break;
    }

    offset += parsed.data.accounts.length;
  }

  accounts.sort((left, right) => {
    const leftConnections = computeConnectionCount(left);
    const rightConnections = computeConnectionCount(right);

    if (leftConnections !== rightConnections) {
      return rightConnections - leftConnections;
    }

    return left.userId.localeCompare(right.userId);
  });

  console.log(`Users in local DB: ${String(accounts.length)}`);
  if (accounts.length === 0) {
    return;
  }

  console.log('');
  console.log(
    'USER ID'.padEnd(28) +
      'HANDLE'.padEnd(16) +
      'CONNECTIONS'.padEnd(14) +
      'FOLLOWERS'.padEnd(12) +
      'FOLLOWING',
  );
  console.log('-'.repeat(82));

  for (const account of accounts) {
    const connections = computeConnectionCount(account);
    const line =
      account.userId.padEnd(28) +
      (account.handle ?? '-').padEnd(16) +
      pad(String(connections), 11) +
      '   ' +
      pad(String(account.followerCount), 9) +
      '   ' +
      pad(String(account.followingCount), 9);
    console.log(line);
  }
}

async function run(): Promise<void> {
  const command = parseCommand(process.argv.slice(2));

  if (command.type === 'help') {
    printHelp();
    const running = await isServerRunningOn8787();
    console.log('');
    console.log(
      running
        ? 'Server check: API is running on localhost:8787.'
        : 'Server check: API is not running on localhost:8787.',
    );
    return;
  }

  await ensureServerRunning();

  if (command.type === 'add') {
    await runAdd(command);
    return;
  }

  if (command.type === 'friend') {
    await runFriend(command);
    return;
  }

  if (command.type === 'reset') {
    return runReset();
  }

  await runList();
}

run().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error('Unknown error while running local seed utility');
  }

  process.exitCode = 1;
});
