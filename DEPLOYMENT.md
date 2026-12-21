# Deployment Guide

This guide covers deploying **Book Store** on Render, running the full stack with Docker Compose, and configuring GitHub Actions CI/CD.

For environment variable details and key setup instructions, see [ENVIRONMENT.md](./ENVIRONMENT.md).

---

## 1. Render Blueprint (Recommended)

The repository includes [`render.yaml`](./render.yaml) to deploy both the Express API and built React SPA from a single web service.

### Steps
1. Sign in to [Render](https://render.com) and click **New → Blueprint**.
2. Connect this GitHub repository (`Abhithakur7080/bookstore`).
3. Render automatically reads `render.yaml`:
   - **Build Command:** `corepack enable && pnpm install --frozen-lockfile && pnpm run build:client && pnpm run build:server`
   - **Start Command:** `pnpm run start`
   - **Health Check Path:** `/api/health`
   - **Auto-Deploy:** Enabled (`autoDeploy: true`)
   - **Auto-Generated Secrets:** `JWT_SECRET`, `JWT_REFRESH_SECRET`
4. Fill in the `sync: false` variables in the Render dashboard:
   - `MONGO_URI` (required)
   - `FRONTEND_URL` (your deployed Render URL, e.g. `https://bookstore-1-f5z3.onrender.com`)
   - `STRIPE_SECRET_KEY` (optional)
   - `MAIL_USER` / `MAIL_PASS` (optional)
5. Deploy and verify `https://<your-service>.onrender.com/api/health`.

### Avoiding Duplicate Deploys
Because `render.yaml` has `autoDeploy: true`, every push to `main` deploys automatically.
- **Recommended:** Leave `RENDER_DEPLOY_HOOK` **unset** in GitHub Secrets so [`.github/workflows/test.yml`](./.github/workflows/test.yml) verifies typechecks/builds and skips the deploy webhook.
- **Alternative (CI-gated deploys):** Set `autoDeploy: false` in Render, copy the **Deploy Hook** URL from **Service → Settings → Deploy Hook**, and save it as the `RENDER_DEPLOY_HOOK` GitHub Actions secret.

---

## 2. Docker Compose (Self-Hosted / Full Local Stack)

[`docker-compose.yml`](./docker-compose.yml) runs three services:
- `mongo` — MongoDB 7 (`localhost:27017`, persisted in `mongo_data` volume)
- `server` — Express 5 API (`localhost:5000`, non-root Node 22 container)
- `client` — Vite production bundle served by Nginx (`localhost:4000`, proxies `/api/` to `server`)

### Steps
```bash
# Ensure server/.env exists
pnpm run env:setup

# Build and start all services
pnpm run docker:up

# View status / logs
docker compose ps
docker compose logs -f

# Stop services
pnpm run docker:down
```

To run only MongoDB locally while developing Node/Vite on your host machine:
```bash
pnpm run docker:mongo
```

---

## 3. GitHub Actions Workflows

### CI/CD — Build and Deploy ([`.github/workflows/test.yml`](./.github/workflows/test.yml))
Runs on every push and pull request to `main`:
1. Installs dependencies with `pnpm install --frozen-lockfile` (Node 22, pnpm cache).
2. Runs `pnpm run typecheck:client` and `pnpm run typecheck:server`.
3. Runs `pnpm run build:client` and `pnpm run build:server`.
4. On pushes to `main`, calls `RENDER_DEPLOY_HOOK` **only if** the secret is configured; otherwise logs a skip notice and succeeds.

### Keep Alive — Render Health Check ([`.github/workflows/keep-alive.yml`](./.github/workflows/keep-alive.yml))
Runs every 10 minutes (and manually via `workflow_dispatch`):
- If `APP_URL` is set as a GitHub Actions variable or secret, pings `<APP_URL>/api/health` to reduce Render free-tier cold starts.
- If `APP_URL` is unset, skips cleanly without failing.

To enable it:
1. Go to **GitHub → Settings → Secrets and variables → Actions → Variables**.
2. Add variable `APP_URL` = `https://<your-service>.onrender.com`.

---

## 4. Troubleshooting

| Symptom | Cause | Fix |
| :--- | :--- | :--- |
| CI badge shows `failing` even though Render is live | Stale/invalid `RENDER_DEPLOY_HOOK` returned HTTP 4xx/5xx (`curl` exit code `22`) while Render auto-deployed independently. | Remove `RENDER_DEPLOY_HOOK` from GitHub Secrets (if using auto-deploy) or update it from Render settings, then re-run the workflow. |
| `stripeConfigured: false` on `/api/health` | `STRIPE_SECRET_KEY` is missing or empty. | Add `STRIPE_SECRET_KEY` in `server/.env` or Render env vars and redeploy. |
| `mailConfigured: false` on `/api/health` | `MAIL_USER` or `MAIL_PASS` is missing. | Add SMTP credentials (e.g., Gmail App Password) and redeploy. |
| CORS errors in production | `FRONTEND_URL` does not match the browser origin. | Set `FRONTEND_URL` to the exact frontend URL (no trailing slash). |
| `pnpm install --frozen-lockfile` fails | `package.json` and `pnpm-lock.yaml` are out of sync. | Run `pnpm install` locally and commit the updated `pnpm-lock.yaml`. |
