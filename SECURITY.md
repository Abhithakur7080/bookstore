# Security Policy

## Supported Versions

Security fixes are applied to the latest state of the `main` branch.

| Branch / Version | Supported |
| :--- | :--- |
| `main` (latest) | Yes |
| Older commits / tags | No |

## Reporting a Vulnerability

If you discover a security vulnerability in **Book Store**, **please do not report it in a public GitHub issue**.

Instead, report it privately via email:
- **Email:** [abhijeetkumar431323@gmail.com](mailto:abhijeetkumar431323@gmail.com)
- **Subject:** `[SECURITY] Book Store — <short summary>`

Please include:
1. A clear description of the vulnerability and its potential impact.
2. Steps to reproduce (or a minimal proof of concept).
3. Affected file paths, endpoints, or configurations.
4. Any suggested remediation, if available.

### What to Expect
- Acknowledgment within **72 hours**.
- Status update and assessment as soon as the issue is triaged.
- Credit in the fix/changelog if you would like to be acknowledged after disclosure.

## Built-In Security Practices

This project uses the following baseline protections:
- **Password hashing:** `argon2`
- **Authentication:** Short-lived JWT access tokens with refresh token support and HTTP-only cookie parsing
- **HTTP security headers:** `helmet` with Content Security Policy
- **CORS allowlist:** Restricted in production to `FRONTEND_URL` (and configured local origins)
- **Input validation:** `zod` schemas on request payloads
- **Secret hygiene:** `.env` files are gitignored; templates live in `server/.env.example` and `client/.env.example` (see [ENVIRONMENT.md](./ENVIRONMENT.md))
- **Docker:** Non-root runtime in `server/Dockerfile` and security headers in `client/nginx.conf`

## Responsible Disclosure Guidelines

- Only test against environments you own or have explicit permission to test.
- Avoid accessing, modifying, or deleting real user data.
- Give reasonable time for a fix to be released before publicly sharing details.
