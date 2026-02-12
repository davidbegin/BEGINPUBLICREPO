NEVER EVER EVER EVER Try to make migrations yourself.

YOU NEED TO USE drizzle-kit to generate migrations.

## Drizzle Integration

Each DO can have it's own ./drizzle/ folder.
- It should have a schema
- It should have a drizzle.config.ts

It should be added to the base `scripts/drizzle-migrations.sh` script.
