# Environment Variables & Keys

This document lists every environment variable, API key, and repository secret used by **Book Store**.

> **Never commit real secrets.** Local `.env` and `.env.*` files are excluded by [`.gitignore`](./.gitignore); only `.env.example` templates are tracked in Git.

## Quick Setup

```bash
pnpm run env:setup
```

This creates:
- `server/.env` from [`server/.env.example`](./server/.env.example)
- `client/.env` from [`client/.env.example`](./client/.env.example)

Existing files are never overwritten. In production (Render, Docker, CI), real environment variables always take precedence over `server/.env` (`override: false` in `server/src/config/index.ts`).

---

## Server Variables (`server/.env`)

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port the Express server listens on. |
| `NODE_ENV` | No | `development` | Runtime mode: `development` or `production`. |
| `MONGO_URI` | **Yes** (prod) | `mongodb://127.0.0.1:27017` | MongoDB connection string (local or MongoDB Atlas SRV URI). |
| `MONGO_DB_NAME` | No | `bookstore` | Database name inside the MongoDB cluster. |
| `JWT_SECRET` | **Yes** (prod) | `dev_jwt_secret_change_me` | Signing secret for access tokens. Use a strong random string in production. |
| `JWT_EXPIRATION` | No | `1h` | Access token lifetime (e.g., `15m`, `1h`). |
| `JWT_REFRESH_SECRET` | **Yes** (prod) | `dev_jwt_refresh_secret_change_me` | Signing secret for refresh tokens. Must differ from `JWT_SECRET`. |
| `JWT_REFRESH_EXPIRATION` | No | `30d` | Refresh token lifetime (e.g., `7d`, `30d`). |
| `FRONTEND_URL` | Recommended | `http://localhost:4000` | Allowed frontend origin for CORS and email links (trailing slashes are trimmed). |
| `STRIPE_SECRET_KEY` | Optional | `""` | Stripe secret key (`sk_test_...` / `sk_live_...`). Enables Stripe Checkout when set. |
| `MAIL_HOST` | Optional | `smtp.gmail.com` | SMTP server hostname. |
| `MAIL_PORT` | Optional | `465` | SMTP port (`465` for SSL/TLS, `587` for STARTTLS). |
| `MAIL_USER` | Optional | `""` | SMTP account username/email. |
| `MAIL_PASS` | Optional | `""` | SMTP password or Gmail App Password. |

Check whether optional integrations are detected at runtime via `GET /api/health`:

```json
{
  "status": "ok",
  "env": "development",
  "database": "bookstore",
  "stripeConfigured": false,
  "mailConfigured": false
}
```

---

## Client Variables (`client/.env`)

Only variables prefixed with `VITE_` are exposed to the browser bundle. **Never put private secrets in `client/.env`.**

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | No | `/api` | Base URL used by RTK Query. Set to a full origin (e.g., `https://api.yourdomain.com/api`) when hosting the frontend separately from the API. |
| `VITE_API_PROXY_TARGET` | No | `http://localhost:5000` | Dev-only Vite proxy target for `/api` requests. |
| `VITE_DEV_PORT` | No | `4000` | Local Vite dev server port. |

---

## How to Generate & Obtain Keys

### JWT Secrets (`JWT_SECRET` & `JWT_REFRESH_SECRET`)
Generate two separate cryptographically strong values:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

On Render, [`render.yaml`](./render.yaml) sets `generateValue: true` for both secrets automatically.

### MongoDB URI (`MONGO_URI`)
- **Local / Docker:** `mongodb://127.0.0.1:27017` (inside Docker Compose, `docker-compose.yml` overrides this to `mongodb://mongo:27017`).
- **MongoDB Atlas:** Create a cluster → **Connect → Drivers** → copy the `mongodb+srv://...` connection string, replace `<username>` and `<password>`, and allow your host's IP under **Network Access**.

### Stripe (`STRIPE_SECRET_KEY`)
1. Go to the [Stripe Dashboard API keys page](https://dashboard.stripe.com/apikeys).
2. Use a **test** key (`sk_test_...`) in development and a **live** key (`sk_live_...`) in production.

### SMTP / Gmail App Password (`MAIL_USER`, `MAIL_PASS`)
1. Enable 2-Step Verification on your Google account.
2. Create an **App Password** under **Security → 2-Step Verification → App passwords**.
3. Use your Gmail address for `MAIL_USER` and the generated 16-character App Password (without spaces) for `MAIL_PASS`.

---

## GitHub Actions Secrets & Variables

Configured under **GitHub → Repository → Settings → Secrets and variables → Actions**:

| Name | Type | Used By | Purpose |
| :--- | :--- | :--- | :--- |
| `RENDER_DEPLOY_HOOK` | Secret (optional) | [`.github/workflows/test.yml`](./.github/workflows/test.yml) | Triggers a Render deploy via `POST` after CI passes. Leave unset when Render `autoDeploy: true` is enabled. |
| `APP_URL` | Variable or Secret (optional) | [`.github/workflows/keep-alive.yml`](./.github/workflows/keep-alive.yml) | Base URL pinged at `<APP_URL>/api/health` every 10 minutes to reduce Render free-tier cold starts. Skipped cleanly when unset. |

## Render Environment Variables

In [`render.yaml`](./render.yaml), variables marked `sync: false` must be entered manually in the Render dashboard:
- `MONGO_URI`
- `FRONTEND_URL`
- `STRIPE_SECRET_KEY` (optional)
- `MAIL_USER` (optional)
- `MAIL_PASS` (optional)

## If a Key Is Ever Leaked

1. Rotate or revoke the key immediately in the provider dashboard (MongoDB Atlas, Stripe, Gmail, Render, etc.).
2. Update the value in your deployment environment / GitHub Secrets.
3. Remove the leaked value from Git history if it was committed.
