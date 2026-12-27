# crime-navigator-orchestrator

A Node.js backend service for Cybercrime Navigator (CN).

> **Research prototype. Do not use on live case data.** CN has not been re-verified
> by an agency in its own environment. See CONTRIBUTING.md and the security notes below.

## Configuration

Set these environment variables (for example in a `.env` file, which must not be committed):

| Variable | Purpose |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | MongoDB connection |
| `PORT` | Port to listen on (default 8082) |
| `JWT_SECRET` | Secret that signs and verifies access tokens. Required: at least 32 random characters |
| `ROLES_BASE_URL` | Address of the roles service that answers `/checkPermission` |
| `CN_ENABLE_SEED_ROUTES` | Set to `true` only to load seed data; leave unset in any deployment |

## Security

- **Token secret (fixed in v1.2).** Releases v1.0 and v1.1 kept the token-signing secret in
  `config/auth.config.js`, so that value is public and anyone could create a valid token.
  From v1.2 the secret is read from `JWT_SECRET`, and the service refuses to start without one,
  with one shorter than 32 characters, or with the published value. Generate a new secret, for
  example with `openssl rand -base64 48`, and use it in the identity and roles services that
  issue tokens as well. Tokens issued under the old secret stop working.
- **Audit trail.** Every workspace and knowledge-base write is recorded in the `auditlogs`
  collection as a hash chain. Give the application's database user only insert and read rights
  on that collection.
- **Seed routes** (`/appendNavigationData`, `/appendValidationData`) are not mounted unless
  `CN_ENABLE_SEED_ROUTES=true`, and then require an administrative role.
- Known open issue: T5, cross-case exposure through the shared-layer fetch (see the paper's
  Appendix B).
