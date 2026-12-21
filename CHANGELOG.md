# Changelog

All notable changes to **Book Store** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

### Added
- Production promo codes across backend order validation, cart, and checkout (`7532cbf`).
- Scheduled GitHub Actions keep-alive ping workflow for the Render `/api/health` endpoint (`40cf2e6`).
- Repository documentation suite: `CONTRIBUTING.md`, `ENVIRONMENT.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, `DEPLOYMENT.md`, `CHANGELOG.md`, and GitHub issue/PR templates.

### Changed
- Enterprise storefront updates, rich author pages, mail center, reviews, separated `client/.env` / `server/.env` templates, Docker Compose stack, Render Blueprint (`render.yaml`), and frozen-lockfile CI/CD workflow (`9762e94`).

## Earlier History

### CI & Build
- Removed hardcoded pnpm version in GitHub Actions to read `packageManager` from `package.json` (`a2683d1`).
- Upgraded GitHub Actions steps to `v4` (`4988b81`).
- Updated CI workflow to use Node.js 22 and pnpm (`f095571`, `30c0bfd`, `6d454ac`).
- Approved native build scripts (`argon2`, `esbuild`) in `pnpm-workspace.yaml` (`6227056`).
- Reinstalled Husky, Commitlint, and Commitizen tooling (`34eaf20`).

### Fixes
- Resolved Vite chunk size warning and circular dependency (`7cdacd6`).
- Resolved TypeScript compilation errors in server build (`727c7e2`).
- Fixed Render build dependency installation behavior (`dffbdbd`, `06e8197`).
