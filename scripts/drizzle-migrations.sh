#!/bin/bash

# This script is used to generate drizzle migrations for each DO.

CONFIGS=(
	"./drizzle.config.ts"
	"./src/do/user/drizzle/drizzle.config.ts"
	"./src/do/groups/drizzle/drizzle.config.ts"
)

for CONFIG in "${CONFIGS[@]}"; do
	echo "Generating migrations for $CONFIG"
	pnpm --filter api exec drizzle-kit generate --config "$CONFIG"
done

echo "Generating Durable Object migrations.ts files"
node ./scripts/generate-do-migrations.mjs
