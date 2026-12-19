# -----------------------------------------
# Stage 1: Build TypeScript server
# -----------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app

# Enable pnpm matching repository packageManager
RUN corepack enable

# Copy workspace manifests first for optimal Docker layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN pnpm install --filter book-management-server --frozen-lockfile

# Copy server source and compile
COPY server/tsconfig.json ./server/
COPY server/src ./server/src

RUN pnpm --filter book-management-server build

# Prune devDependencies for lean runtime image
RUN pnpm install --filter book-management-server --prod --frozen-lockfile --offline

# -----------------------------------------
# Stage 2: Production runtime
# -----------------------------------------
FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=5000

# Create non-root runtime user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/server/node_modules ./server/node_modules
COPY --from=builder --chown=appuser:appgroup /app/server/dist ./server/dist
COPY --from=builder --chown=appuser:appgroup /app/server/package.json ./server/package.json

USER appuser
WORKDIR /app/server

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "dist/app.js"]
