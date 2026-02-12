import {
  devSeedAddResponseSchema,
  devSeedAttachUserResponseSchema,
  devSeedListAccountsResponseSchema,
  devSeedResetResponseSchema,
} from '../src/dev/seed-contract';

const API_ORIGIN = 'http://127.0.0.1:8787';
const ACCOUNTS_PAGE_SIZE = 250;

type ParsedAddCommand = {
  type: 'add';
  userId: string;
  userCount: number;
  connectionCount: number;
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
  console.log('  pnpm seed:local add <id> --users <number> --connections <number>');
  console.log('  pnpm seed:local friend <id> <count>');
  console.log('  pnpm seed:local reset');
  console.log('  pnpm seed:local list');
  console.log('');
  console.log('Aliases:');
  console.log('  --users, -u');
  console.log('  --connections, -c');
  console.log('');
  console.log('add behavior:');
  console.log('  - creates <number> fake users');
  console.log('  - adds random graph edges equal to 3x users created');
  console.log('  - adds requested follower connections to the target <id>');
  console.log('');
  console.log('friend behavior:');
  console.log('  - adds <count> mutual friends for <id> (both directions)');
  console.log('');
  console.log('reset behavior:');
  console.log('  - hard-coded D1 DELETE operations against local DB tables');
}

function parseInteger(value: string, label: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) {
    throw new Error(`${label} must be an integer (received: ${value})`);
  }

  return parsed;
}

function parseAddOptions(tokens: string[]): { userCount: number; connectionCount: number } {
  let userCount: number | null = null;
  let connectionCount: number | null = null;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token !== '--users' && token !== '-u' && token !== '--connections' && token !== '-c') {
      continue;
    }

    const nextValue = tokens[index + 1];
    if (!nextValue || nextValue.startsWith('-')) {
      throw new Error(`Missing value for ${token}`);
    }

    if (token === '--users' || token === '-u') {
      userCount = parseInteger(nextValue, 'users');
      index += 1;
      continue;
    }

    connectionCount = parseInteger(nextValue, 'connections');
    index += 1;
  }

  if (userCount === null) {
    throw new Error('Missing --users/-u option for add command');
  }

  if (connectionCount === null) {
    throw new Error('Missing --connections/-c option for add command');
  }

  if (userCount <= 0) {
    throw new Error('users must be greater than 0');
  }

  if (connectionCount < 0) {
    throw new Error('connections must be 0 or greater');
  }

  return {
    userCount,
    connectionCount,
  };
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
    const userId = argv[1];
    if (!userId) {
      throw new Error('Missing <id> positional argument for add command');
    }

    const options = parseAddOptions(argv.slice(2));
    return {
      type: 'add',
      userId,
      userCount: options.userCount,
      connectionCount: options.connectionCount,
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
  const response = await fetch(`${API_ORIGIN}${path}`, init);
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
      userId: command.userId,
      userCount: command.userCount,
      connectionCount: command.connectionCount,
    }),
  });

  const parsed = devSeedAddResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error('Invalid add response shape');
  }

  const data = parsed.data;
  console.log(`Added fake network for ${data.target.userId}.`);
  console.log(
    `Created users: ${String(data.summary.usersCreated)} | initialized in DO: ${String(data.summary.usersInitializedInDo)}`,
  );
  console.log(
    `Random connections requested: ${String(data.summary.randomConnectionsRequested)} | created: ${String(data.summary.randomConnectionsCreated)} | healed: ${String(data.summary.randomConnectionsHealed)} | skipped: ${String(data.summary.randomConnectionsSkipped)}`,
  );
  console.log(
    `Target connections requested: ${String(data.summary.targetConnectionsRequested)} | created: ${String(data.summary.targetConnectionsCreated)} | healed: ${String(data.summary.targetConnectionsHealed)} | skipped: ${String(data.summary.targetConnectionsSkipped)}`,
  );
  console.log(
    `Target now has followers=${String(data.summary.targetFollowerCount)} and following=${String(data.summary.targetFollowingCount)}.`,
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
    `Mutual edges created/healed/skipped: ${String(data.summary.mutualsCreated)}/${String(data.summary.mutualsHealed)}/${String(data.summary.mutualsSkipped)}`,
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
    await runReset();
    return;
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
