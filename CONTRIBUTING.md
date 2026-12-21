# Contributing to Book Store

Thank you for your interest in contributing to **Book Store**! This guide covers local setup, coding standards, commit conventions, and the pull request workflow.

## Prerequisites

- **Node.js** `>= 22`
- **pnpm** `>= 9` (the workspace pins `pnpm@11.1.2` via `packageManager` in `package.json`; run `corepack enable`)
- **MongoDB** (local instance, MongoDB Atlas, or Docker via `pnpm run docker:mongo`)
- **Git**

## Getting Started

1. **Fork & clone the repository**
   ```bash
   git clone https://github.com/<your-username>/bookstore.git
   cd bookstore
   ```

2. **Install dependencies**
   ```bash
   pnpm install --frozen-lockfile
   ```

3. **Set up environment files**
   ```bash
   pnpm run env:setup
   ```
   This copies `server/.env.example` → `server/.env` and `client/.env.example` → `client/.env` without overwriting existing files. See [ENVIRONMENT.md](./ENVIRONMENT.md) for every variable and how to obtain optional keys (Stripe, SMTP, MongoDB Atlas).

4. **Run the development stack**
   ```bash
   # Optional local MongoDB via Docker
   pnpm run docker:mongo

   # Backend API (http://localhost:5000)
   pnpm run dev:server

   # Frontend SPA (http://localhost:4000, proxies /api -> localhost:5000)
   pnpm run dev:client
   ```

   Verify the server is healthy at `http://localhost:5000/api/health`.

## Branching

Create a focused branch from `main`:

```bash
git checkout -b feat/short-description
```

Recommended prefixes match our commit types: `feat/`, `fix/`, `docs/`, `refactor/`, `chore/`, `ci/`, `perf/`, `style/`, `test/`.

## Commit Message Convention

This repository enforces **Conventional Commits** via **Husky** (`.husky/commit-msg`) and **Commitlint** (`commitlint.config.js`).

Format:
```text
<type>(optional scope): <short imperative summary>
```

Valid types:
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation only
- `style` — formatting or visual changes without logic changes
- `refactor` — code restructuring without changing behavior
- `perf` — performance improvement
- `test` — adding or updating tests
- `build` — build system or dependency changes
- `ci` — GitHub Actions or deployment workflow changes
- `chore` — routine maintenance
- `revert` — revert a previous commit

Examples:
```text
feat: add promo code validation on checkout
fix: handle missing Stripe key gracefully
docs: add environment variable reference
```

Tip: Run `pnpm run commit` to use the interactive Commitizen prompt (`git-cz`).

## Checks Before Opening a Pull Request

Run the same checks that GitHub Actions runs in [`.github/workflows/test.yml`](./.github/workflows/test.yml):

```bash
pnpm run typecheck
pnpm run build
pnpm run lint:client
```

### Additional Guidelines
- Keep pull requests focused on a single concern.
- Never commit `.env` files, real API keys, passwords, or secrets.
- Update documentation (such as `README.md`, `ENVIRONMENT.md`, or `CHANGELOG.md`) when adding scripts, routes, or environment variables.
- Follow existing TypeScript strictness, Zod validation, and Tailwind/Radix component patterns.
- Do not edit `pnpm-lock.yaml` unnecessarily; when changing dependencies, run `pnpm install` and commit the updated lockfile.

## Code of Conduct

Please review and follow our [Code of Conduct](./CODE_OF_CONDUCT.md) in all project interactions.

## Reporting Bugs & Suggesting Features

- For bugs, use the [Bug Report template](./.github/ISSUE_TEMPLATE/bug_report.md).
- For features, use the [Feature Request template](./.github/ISSUE_TEMPLATE/feature_request.md).
- For security vulnerabilities, **do not** open a public issue — follow [SECURITY.md](./SECURITY.md).

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
