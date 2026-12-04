# NIKO CONSULT Management System — Development Status

Updated: 2026-12-03

## Implemented in repository

- Next.js 16 application shell and dashboard.
- Clerk SDK integration points, sign-in/sign-up routes and proxy.
- Neon serverless SQL connection helper.
- Environment variable template.
- Core PostgreSQL migration at `db/migrations/0001_core_schema.sql`.
- Server-side Clerk-to-Neon workspace synchronisation in `lib/workspace.ts`.
- Dashboard reads live workspace metrics from Neon after authentication and active organisation selection.
- Client register with workspace-scoped client creation and client profile pages.
- Operational site register per client, with workspace-scoped site creation.
- Engagement register with draft creation, client assignment, optional site selection and date validation.
- Engagement detail page showing linked sites and selected framework versions.
- Framework catalogue seeded with ISO 9001, ISO 14001, ISO 45001, WIMS, ISCC and RSPO metadata.
- Standards library interface for edition registration and NIKO-authored assessment criteria.
- New framework editions remain inactive by default; requirement text is kept separate from NIKO guidance and must respect source licensing.
- Engagement creation restricted to authorised NIKO CONSULT internal workspace roles; client/site/framework IDs are validated against database records.
- Server actions derive workspace identity from the authenticated Clerk organisation; submitted client IDs are checked against that workspace before site creation.
- Corrected Neon HTTP driver query result handling in workspace synchronisation and dashboard metrics.
- Workspace name, slug and type are resolved from the active Clerk Organization rather than browser-supplied values.

## Product direction

- Official product name: NIKO CONSULT Management System (NIKO CMS).
- Telegram approved for automated client notifications and client messaging.
- Telegram is a communication channel; NIKO CMS remains the authoritative system of record.
- See docs/TELEGRAM-INTEGRATION.md for phased integration, data, privacy and acceptance requirements.

## Development infrastructure

- Neon project: `niko-ims-dev` (PostgreSQL 17, AWS eu-central-1).
- Development branch: `development`.
- Database: `niko_ims`.
- Core schema migration 0001 applied and read-back verified.
- 29 application tables present.
- GitHub repository: `nekt-konnekt/niko-ims`.

## Current limitations / not yet verified

- No local install, lint, typecheck, or production build has been run in this execution.
- Clerk development keys have not been confirmed in the app's local or hosted environment.
- No successful end-to-end sign-in and active-organization sync has been demonstrated yet.
- Clerk role mapping is currently basic: Clerk org admin -> app admin; default members of NIKO internal workspaces -> consultant; default members of client workspaces -> viewer. Fine-grained client-side roles still need deliberate configuration.
- Database row-level security (RLS), cross-tenant negative tests and authorization enforcement are not implemented. Do not use real client data yet.
- Client and site create/list/read flows are implemented; edit/archive flows remain outstanding.
- Engagement edit, archive, assignment and status-transition flows remain outstanding.
- Framework metadata is seeded, but controlled editions are not yet confirmed or activated; engagement framework selection becomes available after applicable editions are registered.
- Evidence uploads, private object storage and controlled client release workflow remain to be built.

## Next execution sequence

1. Run install, lint, typecheck and production build; resolve any SDK/API mismatches.
2. Complete Clerk organisation membership and verify first sign-in end to end.
3. Implement server-side role and engagement authorization.
4. Design and test database row security with a verified request-context strategy and cross-tenant negative tests.
5. Complete engagement edit, status transitions, team assignments and client/site maintenance.
6. Confirm controlled editions and licences for each framework, then add NIKO-authored assessment criteria and approved licensed requirement references.
7. Implement evidence storage and controlled approval/release workflow.
8. Build assessments, findings, corrective actions and reports.

## Development data policy

Use synthetic data only. Do not upload Wilmar's real assessment records, site photographs, internal documents or personal data until access controls, storage security and retention rules have been reviewed.
