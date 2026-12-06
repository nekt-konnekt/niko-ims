# NIKO IMS — Security and Preview Verification

**Checked:** 2026-12-06  
**Repository branch:** `development`  
**Commit checked:** `55b0e40612d288bbad5099b1bd433f37f4316e90`

## Verified healthy

- GitHub Actions CI run `47646717860` completed successfully for the checked commit.
- Vercel deployment `dpl_6KDPbVs3MQtV811em1SVeSppmwnN` for the `development` branch is `READY`.
- The Vercel Preview environment has a non-empty Clerk development secret key (`sk_test_` format) and publishable key (`pk_test_` format).
- A branch-specific Preview `DATABASE_URL` exists for the Neon `development` branch.
- The trusted internal Clerk organisation ID variable is configured for Preview. Secret values and organisation identifiers are intentionally not reproduced here.

## Authentication verification still required

Environment-variable presence and key format are verified, but an authenticated browser sign-in, organisation selection, workspace synchronisation, and sign-out/session-expiry flow have not been exercised. A READY deployment is not proof that runtime authentication works.

## Confirmed database security blockers

Read-only inspection of Neon project `frosty-pine-90766327`, branch `br-lucky-mode-bg8xy9px` (`development`), found:

- 38 application tables in the `public` schema.
- Row-level security is disabled on all 38 tables; FORCE ROW LEVEL SECURITY is also disabled.
- No RLS policies were returned by the catalogue inspection.
- The application database connection currently runs as `niko_ims_owner`, whose PostgreSQL role has `rolbypassrls = true`.

**Do not treat workspace ID filters in application queries as a substitute for database-enforced tenant isolation. Do not merely enable RLS while the application connects as a BYPASSRLS role.** The application currently uses Neon serverless HTTP queries; the request-context design must be made transaction-safe before tenant policies are enabled.

## Required remediation sequence

1. Design a request-scoped database access layer that binds the authenticated Clerk identity, trusted internal organisation, workspace membership and tenant context on the server.
2. Create a dedicated least-privilege runtime database role with no superuser or BYPASSRLS capability; keep schema/migration ownership separate.
3. Make each protected data operation execute with its tenant context in the same database transaction as the query.
4. Add RLS policies for every tenant-owned table, including relationship, evidence, audit and release tables; use explicit rules for global reference/catalogue data.
5. Add automated positive and negative tests proving cross-workspace reads and writes are denied, including direct server actions and file operations.
6. Run migrations on an isolated Neon branch first, then verify the application with the restricted runtime role before applying to the shared development branch.
7. Complete authenticated browser testing of Clerk sign-in, internal workspace resolution and session expiry.

## Production boundary

- The inspected Clerk keys are development/test keys and currently target production as well as development/preview. Separate production Clerk credentials before any production release.
- The production `DATABASE_URL` is documented in Vercel with a temporary development database connection. Replace it with a dedicated production database before commercial launch.
- The development branch is not protected in GitHub at the time of inspection.
- Continue using synthetic data only. Do not expose real client records or send portal invitations until the access-control release gates pass.

## Decision

Preview build and CI are healthy; authentication configuration is present. Runtime sign-in remains untested. Database tenant isolation is **not ready** and is the highest-priority engineering blocker.