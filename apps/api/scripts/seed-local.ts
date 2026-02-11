async function run() {
  const apiUrl = process.env.SEED_API_URL ?? 'http://127.0.0.1:8787';
  const response = await fetch(`${apiUrl}/api/dev/seed`, {
    method: 'POST',
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Seed request failed (${response.status}): ${details}`);
  }

  const result = await response.json();
  console.log('Local seed completed successfully.');
  console.log(JSON.stringify(result, null, 2));
}

run().catch((error: unknown) => {
  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error('Unknown error while seeding local data');
  }
  process.exitCode = 1;
});
