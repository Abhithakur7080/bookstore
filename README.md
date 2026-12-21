![CI/CD](https://github.com/Abhithakur7080/bookstore/actions/workflows/test.yml/badge.svg)

<h1 align="center">
  <img src="./client/src/assets/thumbnail.png" width="35" alt="Book Store Logo" /> BOOK STORE
</h1>

Full-stack online bookstore built with **React 19 + TypeScript + Tailwind CSS v4 + RTK Query** on the frontend and **Node.js + Express 5 + MongoDB** on the backend, with Stripe Checkout, JWT authentication, and an Admin Console.

## Live Demo
[Explore Live](https://bookstore-1-f5z3.onrender.com)

## Architecture

```text
bookstore/
├── client/                 # Vite + React 19 SPA (port 4000 in dev)
│   ├── .env.example        # Client env template (VITE_*)
│   ├── Dockerfile          # Multi-stage Nginx production image
│   └── nginx.conf          # Gzip, security headers, SPA fallback, /api proxy
├── server/                 # Express 5 + TypeScript + Mongoose API (port 5000)
│   ├── .env.example        # Server env template (Mongo, JWT, Stripe, SMTP)
│   └── Dockerfile          # Multi-stage non-root Node 22 production image
├── .github/workflows/      # Frozen-lockfile CI (typecheck + build + deploy hook)
├── docker-compose.yml      # Full local stack (MongoDB 7 + Server + Client)
└── render.yaml             # Render Infrastructure-as-Code Blueprint
```

## Quick Start (Local Development)

### Prerequisites
- Node.js `>= 22`
- pnpm `>= 9` (`corepack enable`)
- MongoDB (local, Atlas, or via `pnpm run docker:mongo`)

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Separated Environment Files
```bash
pnpm run env:setup
```
This creates both files (without overwriting existing ones):
- `server/.env` — `PORT`, `NODE_ENV`, `MONGO_URI`, `MONGO_DB_NAME`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL`, optional `STRIPE_SECRET_KEY`, and optional `MAIL_*`
- `client/.env` — `VITE_API_URL=/api`, `VITE_API_PROXY_TARGET=http://localhost:5000`, `VITE_DEV_PORT=4000`

### 3. Run in Development
```bash
# Terminal 1 — optional local MongoDB via Docker
pnpm run docker:mongo

# Terminal 2 — Express API (http://localhost:5000)
pnpm run dev:server

# Terminal 3 — Vite SPA (http://localhost:4000, proxies /api -> localhost:5000)
pnpm run dev:client
```

Check backend status and env wiring anytime at: `http://localhost:5000/api/health`.

## Docker Compose (Full Stack)

```bash
# Make sure server/.env exists (pnpm run env:setup)
pnpm run docker:up
```
- **Storefront**: `http://localhost:4000` (Nginx serves SPA & proxies `/api/` to server)
- **API & Health**: `http://localhost:5000/api/health`
- **MongoDB**: `localhost:27017` (persisted in `mongo_data` volume)

Stop services with:
```bash
pnpm run docker:down
```

## Workspace Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run env:setup` | Copy `server/.env.example` and `client/.env.example` if missing |
| `pnpm run dev:server` | Start Express API with hot reload |
| `pnpm run dev:client` | Start Vite dev server on port 4000 |
| `pnpm run typecheck` | Run strict TypeScript checks for client & server |
| `pnpm run build` | Build both client and server bundles |
| `pnpm run build:client` | Build Vite client to `client/dist` |
| `pnpm run build:server` | Compile TypeScript server to `server/dist` |
| `pnpm run lint:client` | Run ESLint across `client/` |
| `pnpm run docker:mongo` | Start only MongoDB 7 via Docker Compose |
| `pnpm run docker:up` | Build & launch MongoDB + Server + Client stack |
| `pnpm run docker:down` | Stop Docker Compose services |
| `pnpm run start` | Start compiled production server |

## Deployment

- **Render Blueprint**: Connect the repo on Render using [render.yaml](./render.yaml). It runs `pnpm install --frozen-lockfile`, builds client & server, generates JWT secrets, and monitors `/api/health`.
- **GitHub Actions CI/CD**: On every push/PR to `main`, [.github/workflows/test.yml](./.github/workflows/test.yml) cancels stale runs, caches pnpm, verifies strict typechecks and builds, and safely triggers `RENDER_DEPLOY_HOOK` when configured.
- Full instructions and troubleshooting live in [DEPLOYMENT.md](./DEPLOYMENT.md).

## Documentation & Policies

| Document | Purpose |
| :--- | :--- |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Local setup, Conventional Commits, PR checklist |
| [ENVIRONMENT.md](./ENVIRONMENT.md) | All `server/.env`, `client/.env`, Render, and GitHub Actions keys & secrets |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Render Blueprint, Docker Compose, CI/CD, and keep-alive setup |
| [SECURITY.md](./SECURITY.md) | Private vulnerability reporting and security practices |
| [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) | Community standards (Contributor Covenant v2.1) |
| [CHANGELOG.md](./CHANGELOG.md) | Notable project changes and history |
| [LICENSE](./LICENSE) | MIT License |

## License

This project is licensed under the [MIT License](./LICENSE) — Copyright © 2025 Abhijeet Kumar.

## Contact
Questions or suggestions? Reach out at [abhijeetkumar431323@gmail.com](mailto:abhijeetkumar431323@gmail.com).
