#!/bin/sh
set -e

echo "🚀 Starting boards_ by anace.dev (All-in-One)..."

# Ensure persistent /data directories exist
mkdir -p /data/pgdata /data/uploads /run/postgresql
chown -R postgres:postgres /data/pgdata /run/postgresql
chown -R nextjs:nodejs /data/uploads
chmod 700 /data/pgdata

# Auto-generate and persist NEXTAUTH_SECRET if not provided
if [ -z "$NEXTAUTH_SECRET" ]; then
  if [ ! -f /data/.nextauth_secret ]; then
    openssl rand -base64 32 > /data/.nextauth_secret
    chmod 600 /data/.nextauth_secret
    chown nextjs:nodejs /data/.nextauth_secret
  fi
  export NEXTAUTH_SECRET="$(cat /data/.nextauth_secret)"
fi

export NEXTAUTH_URL="${NEXTAUTH_URL:-http://localhost:3001}"
export STORAGE_LOCAL_PATH="${STORAGE_LOCAL_PATH:-/data/uploads}"

EMBEDDED_PG="false"

# Start embedded PostgreSQL 16 when no external DATABASE_URL is provided
if [ -z "$DATABASE_URL" ]; then
  EMBEDDED_PG="true"
  PG_DB="${POSTGRES_DB:-boards}"
  PG_USER="${POSTGRES_USER:-postgres}"
  PG_PASS="${POSTGRES_PASSWORD:-postgres}"

  if [ ! -s /data/pgdata/PG_VERSION ]; then
    echo "🐘 Initializing embedded PostgreSQL 16 database in /data/pgdata..."
    su-exec postgres initdb -D /data/pgdata --username="$PG_USER" --encoding=UTF8 --locale=C >/dev/null
    echo "listen_addresses = '127.0.0.1'" >> /data/pgdata/postgresql.conf
    echo "port = 5432" >> /data/pgdata/postgresql.conf
  fi

  echo "🐘 Starting embedded PostgreSQL 16..."
  su-exec postgres pg_ctl -D /data/pgdata -l /data/pgdata/postgres.log -w start

  # Ensure password and target database exist
  su-exec postgres psql -U "$PG_USER" -d postgres -tc "ALTER USER \"$PG_USER\" WITH PASSWORD '$PG_PASS';" >/dev/null 2>&1 || true
  DB_EXISTS="$(su-exec postgres psql -U "$PG_USER" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$PG_DB'")"
  if [ "$DB_EXISTS" != "1" ]; then
    echo "📦 Creating database '$PG_DB'..."
    su-exec postgres createdb -U "$PG_USER" "$PG_DB"
  fi

  export DATABASE_URL="postgresql://${PG_USER}:${PG_PASS}@127.0.0.1:5432/${PG_DB}?schema=public"
else
  echo "🔌 Using external DATABASE_URL..."
  node /app/prisma/wait-for-db.js
fi

# Synchronize Prisma schema automatically
echo "📦 Synchronizing Prisma database schema..."
npx prisma db push --skip-generate --accept-data-loss

# Optional sample dataset seeding (set AUTO_SEED=true)
if [ "$AUTO_SEED" = "true" ]; then
  echo "🌱 Running sample database seed..."
  node /app/prisma/seed.js || true
fi

# Graceful shutdown handler for embedded PostgreSQL + Node server
APP_PID=""
shutdown() {
  echo "🛑 Shutting down boards_..."
  if [ -n "$APP_PID" ]; then
    kill -TERM "$APP_PID" 2>/dev/null || true
    wait "$APP_PID" 2>/dev/null || true
  fi
  if [ "$EMBEDDED_PG" = "true" ]; then
    echo "🐘 Stopping embedded PostgreSQL..."
    su-exec postgres pg_ctl -D /data/pgdata -m fast stop || true
  fi
  exit 0
}
trap shutdown TERM INT

echo "✨ boards_ by anace.dev is ready on port ${PORT:-3000}!"
su-exec nextjs "$@" &
APP_PID=$!
wait "$APP_PID"
