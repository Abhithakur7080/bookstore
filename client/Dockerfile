# -----------------------------------------
# Stage 1: Build Vite React SPA
# -----------------------------------------
FROM node:22-alpine AS builder

WORKDIR /app
RUN corepack enable

# Optional build-time API URL (defaults to /api proxied by Nginx)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY client/package.json ./client/
COPY server/package.json ./server/

RUN pnpm install --filter client --frozen-lockfile

COPY client ./client
RUN pnpm --filter client build

# -----------------------------------------
# Stage 2: Serve static SPA with Nginx
# -----------------------------------------
FROM nginx:1.27-alpine AS runner

COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/client/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
