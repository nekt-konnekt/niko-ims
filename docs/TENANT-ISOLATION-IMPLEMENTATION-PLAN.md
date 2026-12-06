# NIKO CMS — Tenant Isolation Implementation Plan

Updated: 2026-12-06
Target: development branch and Neon development branch only
Status: design/audit; no database security changes applied

## Objective

Enforce tenant isolation at the PostgreSQL boundary while preserving the existing Clerk organisation model, consulting workflows, and global standards catalogue. Application-level `workspace_id` predicates remain useful, but they are not a substitute for database-enforced isolation.

## Verified current state

- The development database contains 38 public application tables.
- 31 tables have a `workspace_id` column; 7 do not.
- The catalog check found RLS disabled and FORCE RLS disabled on all 38 tables.
- The connected runtime role was previously observed as `niko_ims_owner`, with `rolsuper = false` and `rolbypassrls = true`. A BYPASSRLS role defeats ordinary RLS policies.
- `lib/db.ts` creates a Neon HTTP SQL client directly from `DATABASE_URL`; it does not establish a workspace-scoped transaction context.
- `lib/workspace.ts` resolves the active Clerk organisation and synchronises the application user, workspace and membership in one SQL statement. Its role mapping uses the Clerk organisation role.
- Existing application queries frequently include explicit `workspace_id` predicates. That is useful defence-in-depth, but the database currently does not enforce those boundaries.
- `app/clients/actions.ts` checks editor roles but does not check `workspace.kind`, whereas the engagement actions explicitly require an internal workspace. The intended client-workspace permissions for CRM management need a product decision before changing behaviour.

## Table classification

### Workspace-scoped data

These tables have `workspace_id` and need tenant policies after the request-context mechanism is proven:

- `action_updates`
- `action_verifications`
- `assessment_observations`
- `assessment_responses`
- `assessment_review_events`
- `assessment_sites`
- `assessments`
- `audit_logs`
- `client_activities`
- `client_contacts`
- `clients`
- `corrective_actions`
- `departments`
- `engagement_activity`
- `engagement_deliverables`
- `engagement_frameworks`
- `engagement_members`
- `engagement_milestones`
- `engagement_sites`
- `engagements`
- `evidence`
- `evidence_files`
- `finding_evidence`
- `finding_requirements`
- `findings`
- `observation_evidence`
- `observations`
- `record_releases`
- `response_evidence`
- `sites`
- `workspace_members`

### Tables without a workspace_id

These must not receive a generic `workspace_id` policy. They need purpose-specific access rules:

- `workspaces`: scope by the active workspace ID and authorised membership.
- `app_users`: restrict access to the authenticated user and users who share an authorised workspace; avoid broad cross-tenant directory access.
- `frameworks`, `framework_versions`, `requirements`, `assessment_questions`: shared catalogue data; grant read access according to the catalogue governance model, with write access limited to authorised NIKO administrators.
- `framework_version_audit`: governance/audit data; access should follow the restricted standards-governance role, not a generic tenant policy.

## Design constraints before enabling RLS

1. The runtime database role must not be a superuser, table owner, or `BYPASSRLS` role. Keep a separate migration/owner credential for schema changes.
2. Workspace context must be set and consumed within the same database transaction. A separate HTTP request that runs `SET LOCAL` and then another query is not safe with a stateless HTTP driver.
3. Every tenant data operation must execute through the approved transaction-aware database boundary. Do not rely on a connection/session setting that may leak across pooled requests.
4. Policies must fail closed when workspace context is missing or invalid.
5. RLS must cover SELECT, INSERT, UPDATE and DELETE separately where appropriate; write checks must validate the new row's workspace.
6. Join tables must be protected too. Composite foreign keys already present in the schema provide additional integrity but do not replace RLS.
7. Shared framework catalogue data must remain readable without granting tenants write access to controlled source content.
8. Portal visibility is a separate permission dimension. Client portal reads must require explicit record release and active portal membership; workspace membership alone must not expose internal notes or drafts.
9. Keep explicit workspace predicates in application SQL as defence-in-depth.
10. Test with the actual restricted runtime role, not the owner role.

## Implementation sequence

### Phase A — finish the code-path inventory

- Inventory every direct `getDb()` call, server action, route handler, page query and background operation.
- Identify any query that reads or writes tenant data without an explicit workspace predicate.
- Confirm which routes are internal-consultant-only and which are intended for client workspaces.
- Resolve the CRM permission discrepancy in `app/clients/actions.ts` with an explicit product decision.
- Identify all portal reads and confirm that none expose unreleased records.

### Phase B — establish the database boundary

- Select a transaction-capable Neon connection pattern compatible with the deployed Next.js/Vercel runtime.
- Implement a server-only workspace transaction helper that obtains the authenticated Clerk organisation, resolves its trusted internal/client workspace mapping, starts a transaction, sets transaction-local context, runs the complete operation and commits/rolls back.
- Refactor workspace synchronisation carefully: bootstrap must not depend on a tenant context that does not yet exist. Separate the minimal trusted workspace bootstrap path from normal tenant-scoped operations.
- Add a dedicated restricted application role and grants; keep the migration owner credential separate.
- Verify the application role cannot bypass RLS and does not own protected tables.

### Phase C — add policies in controlled batches

- Start with low-risk tenant tables and test each policy using two synthetic workspaces.
- Add workspace policies to all workspace-scoped tables and explicit policies for global tables.
- Add restrictive portal-release policies only after portal query semantics are fully inventoried.
- Enable and FORCE RLS only after the restricted runtime role and transaction context have been proven end-to-end.

### Phase D — automated negative tests

- Workspace A cannot SELECT, UPDATE or DELETE Workspace B rows.
- Workspace A cannot INSERT a row referencing Workspace B's parent record.
- Missing workspace context returns no tenant rows and rejects tenant writes.
- A user switching Clerk organisations receives only the selected organisation's data.
- Client users cannot read internal drafts, assessor notes, unpublished findings or unreleased evidence.
- Revoked portal membership and revoked releases immediately deny access.
- The same tests run using the deployed restricted runtime role.

### Phase E — release checks

- Run lint, typecheck, production build and automated security tests.
- Verify Clerk sign-in, organisation switching, membership sync and sign-out in Preview.
- Confirm RLS policy coverage and role attributes from PostgreSQL catalogs.
- Keep production credentials and production database untouched until a separate production-readiness review.

## Explicit non-actions in this increment

- No RLS policy or role change has been applied to Neon.
- No production database, Clerk production credential or Vercel production environment has been changed.
- No CRM route permission behaviour has been changed pending confirmation of the intended client-workspace model.

## Exit criteria

Tenant isolation is not complete until the restricted runtime role is active, every tenant query uses the transaction-scoped context, all applicable tables are protected, and cross-workspace negative tests pass.
