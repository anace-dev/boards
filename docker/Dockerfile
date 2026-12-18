# Base image
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl

# Dependencies (build only)
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma/
RUN npm ci

# Minimal Prisma CLI for runtime schema push
FROM base AS prisma-cli
WORKDIR /prisma-cli
RUN npm init -y >/dev/null 2>&1 \
    && npm install --omit=dev --no-audit --no-fund prisma@5.22.0 \
    && npm cache clean --force \
    && rm -rf /root/.npm

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Dummy env for build time
ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/excalispace?schema=public"
ENV NEXTAUTH_SECRET="dummy-secret-for-build-stage-only-12345678"
ENV NEXTAUTH_URL="http://localhost:3001"

RUN npx prisma generate
RUN npm run build

# Slim Production Runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy minimal standalone build + public + prisma + slim Prisma CLI
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=prisma-cli /prisma-cli/node_modules /prisma-cli/node_modules

# Copy entrypoint script
COPY docker/entrypoint.sh /app/docker-entrypoint.sh
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh

# Create uploads folder with write permissions
RUN mkdir -p /app/public/uploads && chown -R nextjs:nodejs /app/public/uploads

USER nextjs

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["node", "server.js"]
