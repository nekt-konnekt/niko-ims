# NIKO IMS — Development Status

Updated: 2026-12-03

## Implemented in repository

- Next.js application shell and dashboard placeholder.
- Clerk SDK integration points and sign-in/sign-up routes.
- Neon serverless SQL connection helper.
- Environment variable template.
- Initial core PostgreSQL schema migration at `db/migrations/0001_core_schema.sql`.

## Not yet connected or verified

- No NIKO IMS Neon project has been selected or provisioned.
- The schema migration has not been applied to a database.
- Clerk development keys have not been installed in the local or hosted app environment.
- No Clerk user has registered or joined the NIKO CONSULT organization.
- Workspace authorization, RLS policies and cross-tenant security tests are not yet implemented.
- File storage, uploads, and client-facing release workflow are not implemented.
- No local install, lint, typecheck, or production build has been run in this execution.

## Next execution sequence

1. Select the Neon account and create or identify a dedicated NIKO IMS development project.
2. Apply the core schema migration on a development branch and verify constraints/indexes.
3. Implement Clerk user synchronization and workspace membership resolution.
4. Implement server-side workspace and engagement authorization.
5. Add database row security with a verified request-context strategy and negative cross-tenant tests.
6. Replace dashboard placeholders with live workspace and engagement data.
7. Add client/site/engagement CRUD.

## Development data policy

Use synthetic data only. Do not upload Wilmar's real assessment records, site photographs, internal documents or personal data until access controls, storage security and retention rules have been reviewed.
