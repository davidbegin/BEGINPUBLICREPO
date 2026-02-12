export type SeedUserFixture = {
  id: string;
  handle: string;
  name: string;
  email: string;
  image: string | null;
};

export type SeedFollowFixture = {
  followerId: string;
  followeeId: string;
};

export type SeedPostFixture = {
  postId: string;
  userId: string;
  content: string;
};

export const seedUsers: SeedUserFixture[] = [
  {
    id: "seed-user-alice",
    handle: "alice",
    name: "Alice",
    email: "alice@seed.local",
    image: null,
  },
  {
    id: "seed-user-bob",
    handle: "bob",
    name: "Bob",
    email: "bob@seed.local",
    image: null,
  },
  {
    id: "seed-user-charlie",
    handle: "charlie",
    name: "Charlie",
    email: "charlie@seed.local",
    image: null,
  },
  {
    id: "seed-user-dana",
    handle: "dana",
    name: "Dana",
    email: "dana@seed.local",
    image: null,
  },
];

export const seedFollows: SeedFollowFixture[] = [
  { followerId: "seed-user-alice", followeeId: "seed-user-bob" },
  { followerId: "seed-user-alice", followeeId: "seed-user-charlie" },
  { followerId: "seed-user-bob", followeeId: "seed-user-charlie" },
  { followerId: "seed-user-charlie", followeeId: "seed-user-dana" },
];

const id = process.env.LOCAL_USER;
if (id) {
  seedFollows.push(
    { followerId: "seed-user-alice", followeeId: id },
    { followerId: "seed-user-alice", followeeId: id },
    { followerId: "seed-user-bob", followeeId: id },
    { followerId: "seed-user-charlie", followeeId: id },
  );
}

export const seedPosts: SeedPostFixture[] = [
  {
    postId: "seed-post-001",
    userId: "seed-user-charlie",
    content: "Morning update: shipping the feed fan-out test data.",
  },
  {
    postId: "seed-post-002",
    userId: "seed-user-bob",
    content: "Working on idempotent local seeds today.",
  },
  {
    postId: "seed-post-003",
    userId: "seed-user-dana",
    content: "Durable Objects are looking good in local dev.",
  },
];
