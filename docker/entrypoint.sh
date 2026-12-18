#!/bin/sh
set -e

echo "🚀 Starting ExcaliSpace container..."

# 1. Wait for PostgreSQL to accept connections
node prisma/wait-for-db.js

# 2. Push schema to ensure all tables exist
echo "📦 Synchronizing Prisma database schema..."
/prisma-cli/node_modules/.bin/prisma db push --schema=/app/prisma/schema.prisma --skip-generate --accept-data-loss

# 3. Optional seed (only when AUTO_SEED=true; otherwise first-access Setup Wizard at /setup handles admin creation)
if [ "$AUTO_SEED" = "true" ]; then
  echo "🌱 Running database seed..."
  node prisma/seed.js || true
fi

echo "✨ ExcaliSpace is ready! Starting web server on port 3000..."
exec "$@"
