# NIKO CONSULT — Development Status

Updated: 2026-12-04 (engagement team assignment increment committed; CI verification pending)  
Product: NIKO CONSULT Consulting Management System (NIKO CMS)  
Repository: `nekt-konnekt/niko-ims`

## Executive position

The application foundation and several first operational screens exist. The product is not yet an end-to-end consulting management system. Some modules currently have database structures without complete user workflows.

**Telegram is intentionally deferred to the final delivery phase.** Do not begin bot, notification, inbox or client-messaging implementation until the core modules below are usable and security-reviewed.

## Module status

| Module | Current implementation | Remaining work | Status |
|---|---|---|---|
| Application foundation | Next.js 16 shell, Clerk integration points, Neon helper, core migration, workspace synchronisation, dashboard | Verify sign-in in deployed environment; complete role model, server authorisation, RLS and cross-tenant tests | Foundation present; security incomplete |
| Clients & CRM | Workspace-scoped client register; client profiles and sites; client contact creation/listing; activity timeline with call/email/meeting/site visit/note/follow-up logging | Client edit/archive; contact edit/deactivation and verification; follow-up completion/overdue queue; audit events; cross-tenant security tests | Partial — CRM v1 increment added |
| Engagements | Create/list/detail; client and site association; framework-version selection; scope/objectives/priority editing; milestone and deliverable creation; engagement activity history | Edit/archive; lifecycle transitions; team assignments; consultant allocation; deliverable review/status updates; automated tests | Partial — engagement workspace increment added |
| Standards Library | Framework catalogue; edition registration and governance; edition detail; hierarchical clauses; multiple NIKO-authored questions per clause; governance history; draft-only authoring, editing, question deactivation and requirement deactivation with governance history | Bulk import; framework mappings; formal review reminders; immutable assessment snapshots; end-to-end tests and controlled edition population | Partial — authoring workspace incremented; content not yet assessment-ready |
| Assessments & Audits | Assessment register and setup; question/response capture; private assessor notes; progress; submit/return/approve review workflow; site scope; response-linked internal observations, draft findings and recommendations | Assessor assignment; secure evidence upload/linking; finding review and explicit client release; immutable snapshots; RLS and end-to-end tests | Partial — assessment-to-finding vertical slice added |
| Documents & Evidence | Evidence and evidence-file metadata tables; evidence relationships to responses, observations and findings | Private object storage; upload/download authorisation; file validation; evidence register; document records and versions; reusable linking UI | Schema foundation only |
| Findings & Corrective Actions | Observation, finding, corrective-action, update and verification tables | Capture/review/classification; recommendations; approval and client release; action assignment and updates; verification screens and audit events | Schema foundation only |
| Reports & Analytics | Workspace-scoped operational analytics for clients, engagements, assessments, findings, corrective actions, overdue actions and evidence; engagement portfolio and assessment/classification breakdowns | Report builder, templates, review/approval, immutable releases, exports and client-facing analytics | Partial — internal operational dashboard added |
| Telegram | Product decision and architecture document | Bot setup, verified contact linking, notification delivery and consultant inbox | Deferred — final phase |

Detailed scope and acceptance checks are in `docs/modules/`.

## Implemented repository elements

- Next.js 16 application shell and dashboard.
- Clerk SDK integration points, sign-in/sign-up routes and proxy.
- Neon serverless SQL connection helper.
- Environment variable template.
- Core PostgreSQL migration at `db/migrations/0001_core_schema.sql`.
- Server-side Clerk-to-Neon workspace synchronisation in `lib/workspace.ts`.
- Dashboard reads workspace metrics from Neon after authentication and active organisation selection.
- Client register with workspace-scoped client creation and client profile pages.
- Operational site register per client, with workspace-scoped site creation.
- Engagement register with draft creation, client assignment, optional site selection and date validation.
- Engagement detail page showing linked sites and selected framework versions.
- Framework catalogue contains ISO 9001, ISO 14001, ISO 45001, optional client-specific IMS, ISCC and RSPO metadata.
- Standards library interface for edition registration, source/licence/applicability metadata and NIKO-authored assessment criteria.\n- Standards governance migration 0003 adds review states, audit history and edition identity protection.\n- Standards UI supports submission, approval/activation by senior roles and retirement.

## Neon development database check (2026-12-04)

The connected Neon project is `niko-ims-dev` (project `frosty-pine-90766327`), branch `development`. Migrations 0002, 0003 and 0004 were tested on a temporary branch and then applied to `development`. Read-only verification confirmed the CRM contacts/activity tables, framework governance fields and audit table, assessment site/review tables, review columns and identity-protection trigger. The six framework metadata records exist, but there are zero framework editions, zero assessment questions and zero workspace rows. The migrations were applied through direct SQL transactions; a migration-history ledger has not yet been added.

## Important limitations and release blockers

- GitHub Actions run 47330029853 on commit `f57bca73dfb3c75fb95732a7a60c6e2081ee74d9`: dependency installation, lint, TypeScript checking and production build all passed. The previous auth and Neon result typing errors were corrected; unused-import warnings were cleaned up.
- The Vercel development-preview environment currently has no configured environment variables. Clerk development keys and successful end-to-end sign-in/organisation sync have not been demonstrated in the deployed environment. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` and `DATABASE_URL` to Vercel project environments; do not send secrets in chat or commit them.
- Role mapping is basic; fine-grained permissions and engagement membership enforcement need work.
- Database row-level security (RLS), cross-tenant negative tests and comprehensive authorisation enforcement are not implemented.
- Do not use real client data until tenant isolation and access controls are tested.
- Client/site edit and archive flows remain outstanding.\n- CRM contacts and activity are create/list only; edit/deactivate, contact verification, follow-up completion and audit events remain outstanding.
- Engagement edit, archive, assignment and status-transition flows remain outstanding.
- Framework metadata does not mean the controlled editions are configured. IMS is optional and client-specific; it is not a universal certification scheme. No framework edition should be treated as assessment-ready until source, licence, edition and applicability are verified. Migrations 0002–0004 are applied to the development branch, but the migration ledger and automated migration runner are still outstanding.
- No secure evidence upload or private object-storage integration is complete.
- Assessment execution and assessment-response-to-finding workflow are committed on the development branch. Migration 0005 is applied and schema-verified. The finding-creation SQL was validated with a non-executing query plan. GitHub CI and the Vercel development preview build passed for the latest implementation snapshot. Evidence upload, controlled client release, immutable snapshots and live end-to-end tests remain outstanding.

## Recommended delivery sequence

1. **Stabilise the foundation:** fix current TypeScript errors; achieve lint, typecheck and production build success; verify Clerk sign-in; define roles and server-side access policies; implement RLS and cross-tenant tests.
2. **Finish Clients & CRM:** client/site maintenance, contact editing/verification, follow-up management and CRM audit history.
3. **Finish Engagements:** editing, lifecycle, team assignments, scope and engagement activity.
4. **Complete Standards Library:** finish requirement deactivation, import tooling, framework mappings, edition snapshots and controlled edition verification.
5. **Build Assessments & Audits:** verify migrations and first workflow, then add evidence links, site/department scope, assessor assignments and immutable assessment snapshots.
6. **Build Documents & Evidence:** private storage, upload lifecycle, metadata, versioning and reusable links.
7. **Build Findings & Corrective Actions:** observation review, finding classification, recommendation, explicit release, action ownership, updates and verification.
8. **Build Reports & Analytics:** draft from approved records, review, publish immutable report versions and operational dashboards.
9. **Security and pilot hardening:** access tests, audit coverage, backup/restore, retention, monitoring and mobile field usability.
10. **Telegram final phase:** bot opt-in/linking, notifications, client conversations and consultant inbox.

## Developer handover rules

- Read the module guide before changing a module.
- Inspect the actual migration and server-side access patterns before changing schema or actions.
- Keep tenant scoping and authorisation on the server.
- Never expose internal consultant notes or draft conclusions to client users.
- Treat client-visible release as an explicit, attributable action.
- Keep uploaded objects private and use authorised, short-lived access.
- Do not load copyrighted standard text without documented permission.
- Do not start Telegram implementation ahead of the core module sequence.
- Update this file and the relevant module guide whenever a module's implementation status changes.

## Development data policy

Use synthetic data only. Do not upload Wilmar's real assessment records, site photographs, internal documents or personal data until access controls, storage security and retention rules have been reviewed.


## Vercel deployment

- Vercel project `niko-ims` was created under the Nekt-Konnekt team and linked to GitHub repository `nekt-konnekt/niko-ims`.
- Project ID: `prj_E1zFGh7ULpsS7XBbrIhw08G7eQ4U`; production branch: `main`.
- Initial deployment ID: `dpl_CiqfdQSbHmA7MPT3AosKadidANyP`, built from commit `f57bca73dfb3c75fb95732a7a60c6e2081ee74d9`. Deployment is READY and the stable project alias is `https://niko-ims.vercel.app`. Runtime authentication and database connectivity are not configured yet, so this is a hosted visual preview, not an operational client workspace.
- Vercel environment-variable inspection currently returns zero configured variables. Required variables: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `DATABASE_URL`, and optionally `NEXT_PUBLIC_APP_URL`. Add secrets directly in Vercel Project Settings → Environment Variables. Use development Clerk and Neon credentials for preview only; never put production credentials in preview or commit secrets.
- The first Git-linked deployment was created from `main`, which Vercel currently identifies as the production branch. Until a separate staging branch and preview configuration are established, be deliberate about changes pushed to `main`.
- Use synthetic client records for demonstrations. Do not load Wilmar records, site photos or other confidential client data.

- A `development` Git branch was created from the reviewed `main` state on 2026-12-04. Use it for ongoing feature development; pushes to it should create Vercel Preview deployments, while `main` remains the production branch.


## Workspace role-mapping hardening (2026-12-04)

- `lib/workspace.ts` now preserves recognised Clerk organisation roles (`owner`, `admin`, `lead_consultant`, `consultant`, `reviewer`, `client_manager`, `action_owner`, `viewer`) when synchronising workspace membership.
- Default Clerk `org:member` remains `consultant` for NIKO's internal organisation and `viewer` for client organisations.
- Unknown Clerk roles now fail closed to `viewer` instead of being implicitly granted consultant permissions in the internal workspace.
- This is code-side hardening; verify Clerk custom role identifiers match the documented suffixes in the NIKO IMS Clerk instance before inviting production users.


## Internal workspace identity hardening (2026-12-04)

- Internal workspace classification now requires an exact match against `NIKO_INTERNAL_CLERK_ORGANIZATION_ID`; organisation names and slugs are not trusted for privilege classification.
- The development preview branch has this variable set to the verified NIKO CONSULT development organisation ID. Other organisations default to client workspace classification.
- The identifier is a non-secret configuration value. Configure the matching trusted organisation ID separately for each Clerk instance/environment before enabling internal team access there.
- This change supersedes the earlier slug-prefix classification described in prior notes.


## NIKO CMS workspace UI refresh (2026-12-04)

- The supplied Clerk dashboard screenshots are the visual reference for NIKO CMS navigation and overview.
- Added a branded workspace shell with NIKO CONSULT identity, Clerk organisation switcher, module search, grouped navigation, account controls and a responsive mobile drawer.
- Reworked the overview into business metric cards, quick links to core modules, workspace identity/access summary and delivery-attention indicators.
- Clerk remains the authentication and organisation-management provider; the application interface is branded and structured as NIKO CMS.
- Initial navigation groups: Workspace; Consulting operations; Quality & delivery; Administration.
- Documents & Evidence, Findings & Actions, Reports & Analytics and Workspace Settings are visible as planned modules but marked Later until their routes are implemented.
- The shared shell is mounted across dashboard, clients, engagements, standards and assessments routes; existing module page headers are suppressed so the navigation remains consistent.


## Operational module UI consistency pass (2026-12-04)

- Standardised the shared shell breadcrumb labels for Clients & CRM, Engagements, Standards Library and Assessments & Audits.
- Normalised the existing module pages to render inside the shared shell content area rather than keeping their legacy full-page background, duplicated top headers and nested page padding.
- Added shared styling for module cards, form controls, focus states and small-screen layouts while retaining the existing server actions and workspace-scoped data queries.
- This is a presentation and navigation consistency pass; it does not claim that the remaining edit/archive, evidence, corrective-action, reporting or role-hardening workflows are complete.
- Verification required: Vercel production build and GitHub CI after this commit; then manually exercise each module route with an authenticated internal workspace and a client workspace.


## Evidence Management — initial implementation (2026-12-04)

- Added the Documents & Evidence module to the shared workspace navigation and shell router.
- Added evidence register and detail routes, with workspace-scoped database reads and role-gated description edits.
- Added direct-to-R2 upload flow using short-lived presigned PUT URLs and authorised 60-second presigned GET downloads.
- Uses existing Neon evidence, evidence_files, response_evidence, and finding_evidence schema from migration 0001; no migration was added.
- Added MIME allowlist, 15 MB application checks, engagement association checks, optional assessment-response/finding links, and audit events for upload/download-link issuance.
- Added AWS SDK v3 dependencies and documented server-side R2 environment variables in .env.example.
- Not yet end-to-end enabled: R2 account/bucket/API credentials and bucket CORS must be configured in Vercel and local development. Client-portal access, multi-link editing, file-signature validation, malware scanning, checksum verification, versioning, retention/deletion and orphan cleanup remain follow-up work.
- Before marking complete, run CI and Vercel build; test allowed/blocked MIME types, upload size boundaries, link constraints, private download expiry, and cross-workspace denial.


## Findings & Corrective Actions — initial internal workflow (2026-12-04)

- Added an internal findings and corrective-action register at /actions and a corrective-action detail/history page.
- Added reviewer approval for draft findings without exposing them to client workspaces.
- Approved findings can create corrective actions with a due date and expected outcome.
- Added progress updates, submission for verification, reviewer verification/rejection/request-for-information decisions, reopening and audit events.
- Enabled the Findings & Actions workspace navigation route.
- No client release or client portal workflow is implemented; all records remain internal drafts. Client-side action ownership, evidence submission and immutable release snapshots remain future work.
- Validate CI/build and manually test all role transitions and workspace isolation before treating this module as complete.


## Standards Library — requirement lifecycle increment (2026-12-04)

- Added migration 0006 to introduce a non-destructive `requirements.is_active` flag and an index for edition/lifecycle ordering.
- Applied the migration to the Neon development branch and verified the existing framework catalogue remains unchanged.
- Added a server action to deactivate requirements only within inactive draft editions; the action records a framework-version governance event and does not delete clause/question history.
- Updated the edition detail UI to show requirement state, prevent adding or editing questions on inactive requirements, and allow authorised internal editors to deactivate active draft requirements.
- This change is committed to the `development` branch. CI and preview build verification are still required before treating the increment as complete.


## QHSE consulting product scope correction (2026-12-04)

- Confirmed the product is NIKO CONSULT's internal consulting operations system, not a certification-body system.
- Corrected the framework catalogue entry from Wilmar-specific WIMS to optional client-specific IMS. The IMS record is included only when the client already has an IMS and supplies its controlled scope, edition and usage permissions.
- Added migration 0007 so the WIMS-to-IMS correction is repeatable in database setup.
- Added `docs/modules/qhse-consulting-delivery.md` defining the client consulting lifecycle, supported frameworks/schemes, product boundaries and engagement-management acceptance criteria.
- Supported framework/scheme catalogue: ISO 9001, ISO 14001, ISO 45001, optional client-specific IMS, ISCC and RSPO.


## Engagement workspace increment (2026-12-04)

- Added the engagement detail workspace at `app/engagements/[id]/page.tsx`, with workspace-scoped engagement/client lookup, scope and objectives editor, priority, selected controlled framework editions, linked sites, milestones, deliverables and recent activity.
- Added server actions for scope/objectives/priority updates, milestone creation and deliverable creation. Each action requires an authenticated internal workspace editor and verifies engagement membership in the active workspace.
- Added engagement activity records for scope changes, milestone additions and deliverable additions.
- The scheme display remains extensible: ISO standards, ISCC, RSPO and administrator-added certification schemes can be associated through framework editions; client IMS remains optional.
- GitHub Actions returned no push workflow runs for this latest commit at the time of checking. Build, lint, typecheck and deployed preview verification remain outstanding; do not treat this increment as CI-verified.


## Engagement team assignment increment (2026-12-04)

- Reused the existing `engagement_members` relationship table; no duplicate assignment table or schema migration was needed.
- Added an engagement team section to the engagement detail page, showing assigned NIKO CONSULT members and their delivery roles.
- Added server actions to assign/update and remove engagement members. Assignment checks the authenticated internal workspace, verifies the engagement belongs to it, and confirms the selected person is an eligible member of that same workspace before writing.
- Supported engagement roles: lead consultant, consultant, reviewer and project coordinator. The underlying `engagement_role` column is text, so project coordinator does not require a database enum change.
- Assignment and removal events are added to the engagement activity timeline with the acting app user where available.
- Fixed the milestone and deliverable date validators to use the intended ISO date pattern.
- Development database inspection confirmed the existing assignment table, composite engagement/user key, workspace membership roles and one eligible internal workspace member. No production/client data was inserted.
- Latest code commits: `f0cf58a` (assignment actions), `41a080e` (team UI), `5697e6c` (date validation).
- TypeScript, lint, build, browser workflow and deployment checks have not yet been confirmed for this increment. Do not treat it as release-verified.


## Reports & Analytics — operational dashboard increment (2026-12-04)

- Added `app/reports/page.tsx` with workspace-scoped operational KPIs, engagement portfolio, assessment status distribution, findings classification summary and overdue corrective-action list.
- Reports are read-only and link back to the source engagement, assessment and corrective-action records. The page explicitly distinguishes this operational snapshot from a released client report or certification decision.
- Added Reports & Analytics to the shared shell route allowlist and removed the disabled “Later” navigation state; the shared breadcrumb now recognises the reports route.
- The page requires an authenticated internal workspace. Client portal reporting, configurable templates, approval, immutable report releases and export workflows are not implemented.
- Neon development schema was inspected before implementation to confirm the queried table and column names. No data or schema migration was changed.
- Build, lint, TypeScript, authenticated browser and deployment verification are pending.


## Workspace settings and preview access diagnostic (2026-12-05)

- Added `app/settings/page.tsx` with an initial workspace profile, Clerk/Neon connection status, current workspace role and clear configuration guidance. This is an initial read-only settings screen; member management, invitations, policy editing and audit-log administration remain future work.
- Activated Workspace settings in the sidebar and mounted `/settings` inside the shared workspace shell.
- Standards Library now shows an explicit configuration warning instead of silently redirecting when required preview environment variables are missing.
- Security/Preview verification on 2026-12-06 confirmed non-empty Clerk development keys (`sk_test_` and `pk_test_`) and a branch-specific Neon development `DATABASE_URL` in Vercel Preview. GitHub CI passed for commit `55b0e40612d288bbad5099b1bd433f37f4316e90`, and its Vercel Preview deployment is READY. Authenticated browser sign-in and workspace synchronisation remain untested. A read-only Neon catalogue inspection found RLS disabled on all 38 application tables and the runtime database role `niko_ims_owner` has `BYPASSRLS`; database tenant isolation is therefore not release-ready. See `docs/SECURITY-VERIFICATION.md` for evidence and the required remediation sequence. The inspected development Clerk keys also target production and must be separated before production release.
- Neon development branch schema was checked read-only: six framework metadata records exist, but there are currently zero framework editions, requirements or assessment questions. The Standards Library can therefore show its catalogue, but no edition content will appear until controlled editions are registered.
- No database schema or production data was changed in this increment.

## Client and external-consultant portal foundation (2026-12-05)

- Product direction confirmed: NIKO CONSULT staff retain the internal workspace; client representatives and external consultants use a separate client portal with distinct, scoped access.
- Added `docs/modules/CLIENT-PORTAL-ACCESS.md` documenting unique recipient-bound invitation links, verified-email acceptance, expiry, single use, revocation, client-wide versus engagement-only scope, explicit client release, audit requirements and security acceptance tests.
- Added additive migration `db/migrations/0006_client_portal_access.sql` defining portal invitations and portal memberships. Client representatives are scoped to a client; external consultants are scoped to a specific engagement belonging to that client. Invitation tokens are stored as hashes and do not grant access by themselves.
- Updated the connected Clerk development instance sign-up mode from `public` to `restricted`, after a dry-run preview. This is a live development-instance setting change. It does not itself create invitations or portal authorization.
- Repository inspection found that `getCurrentWorkspace()` currently provisions a workspace membership from the active Clerk organisation, and the existing `/clients` area is an internal CRM. The portal must use a separate database-backed membership resolver; it must not reuse workspace auto-provisioning or assume a Clerk organisation membership grants client portal access.
- Migration 0006 is committed to the `development` branch but has NOT been applied to Neon. Portal routes, invitation issuance/acceptance, membership resolution, client-visible record release filtering, private file access and negative authorization tests are NOT implemented yet.
- Release gate: do not send invitations or expose real client records until the migration is applied and the portal authorization and cross-client/engagement tests pass.

## Engagement delivery ownership increment (2026-12-06)

- Added server actions to assign or clear milestone and deliverable owners, update milestone progress, and move deliverables through not started, in progress, submitted, accepted or rejected states.
- Ownership is restricted to people already assigned to the engagement team; management actions are restricted to workspace owners, admins and lead consultants.
- Deliverable acceptance/rejection records the reviewing app user and timestamp; each update writes an engagement activity event.
- Updated the engagement workspace UI to show owner and progress controls for each milestone and deliverable.
- Existing migration 0008 already contains the required owner, status and review columns; no database migration was added.
- Commits: 35c0f18 (server actions), 8913b71 (workspace UI). CI, TypeScript, preview deployment and authenticated workflow checks are still pending. Do not treat this increment as verified until those checks pass.


## Controlled engagement lifecycle increment (2026-12-06)

- Added a server-enforced engagement lifecycle: draft → active/archived; active → on hold/completed; on hold → active/completed; completed → archived; archived is terminal.
- Activation requires an assigned lead consultant. Completion requires all milestones completed and all deliverables accepted.
- Successful transitions set the actual end date on completion, update the actor and timestamp, and create both engagement activity and audit log records.
- Added status controls to the engagement workspace for owners, admins and lead consultants. Server-side authorization remains authoritative.
- Reused the existing engagement_status enum and actual_end_date/updated_by columns; no database migration was needed.
- Commits: db4b1d5 (server transition action), 4fb775b (workspace UI), 4e670bc (module guide). CI, TypeScript, Vercel Preview and authenticated transition tests remain pending.

## Framework Library 2.0 catalogue increment (2026-12-06)

- Added migration 0011 to classify framework records by type, domain, tier, sector and catalogue status, and to record client-specific IMS identity separately.
- Seeded 15 ISO framework identities while retaining ISCC and RSPO as external schemes and the generic IMS record as client-specific.
- Added edition lineage and source-verification fields. The migration was applied to the Neon development branch only.
- The catalogue UI now displays classification metadata. No current editions or copyrighted source text were imported; each controlled edition still requires official-source and licence verification.
- Remaining library work: search/filter, client adoption, engagement edition snapshots, detailed edition history, bulk import, verified edition records and automated end-to-end tests.
