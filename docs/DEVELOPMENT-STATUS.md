# NIKO IMS — Development Status

Updated: 2026-12-03

## Implemented in repository

- Next.js application shell and dashboard placeholder.
- Clerk SDK integration points and sign-in/sign-up routes.
- Neon serverless SQL connection helper.
- Environment variable template.
- Initial core PostgreSQL schema migration at `db/migrations/0001_core_schema.sql`.

## Development infrastructure

- Neon project provisioned: `niko-ims-dev` (PostgreSQL 17, AWS eu-central-1).
- Development branch: `development`.
- Database: `niko_ims`.
- Core schema migration 0001 applied and read-back verified on the development branch.
- Schema currently contains 29 application tables, including workspaces, clients, sites, engagements, frameworks, assessments, evidence, findings, corrective actions, releases and audit logs.

## Not yet connected or verified

- Clerk development keys have not been installed in the local or hosted app environment.
- No Clerk user has registered or joined the NIKO CONSULT organization.
- Workspace authorization, RLS policies and cross-tenant security tests are not yet implemented.
- File storage, uploads, and client-facing release workflow are not implemented.
- No local install, lint, typecheck, or production build has been run in this execution.

## Next execution sequence

1. Implement Clerk user synchronization and workspace membership resolution.
2. Implement server-side workspace and engagement authorization.
3. Design and test database row security with a verified request-context strategy and negative cross-tenant tests.
4. Replace dashboard placeholders with live workspace and engagement data.
5. Add client/site/engagement CRUD.
6. Implement private evidence storage and the controlled client-release workflow.
7. Run local install, lint, typecheck, and production build; then deploy a development preview.

## Development data policy

Use synthetic data only. Do not upload Wilmar's real assessment records, site photographs, internal documents or personal data until access controls, storage security and retention rules have been reviewed.
