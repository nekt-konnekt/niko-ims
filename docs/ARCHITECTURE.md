# NIKO CONSULT — Architecture

**Product:** Consulting Management System (NIKO CMS)  
**Status:** Architecture baseline; implementation is incremental

## 1. Architecture principles

1. Model the consulting lifecycle as connected relational records.
2. Treat workspace and engagement boundaries as security boundaries.
3. Keep NIKO-private content separate from client-released content.
4. Preserve historical versions and decisions.
5. Keep provider-specific services behind replaceable adapters.
6. Build the responsive web experience before native mobile or offline capability.
7. Complete core consulting operations before adding communication-channel integrations.

## 2. Current and planned stack

- **Web application:** Next.js 16 + TypeScript
- **UI:** Tailwind CSS
- **Relational database:** PostgreSQL on Neon
- **Authentication:** Clerk
- **Object storage:** Cloudflare R2 planned; secure upload integration is not yet complete
- **Hosting:** Vercel
- **Source control:** GitHub

The repository contains application code, a core schema migration and provider integration code. This does not imply every external environment is configured or production-ready. Use free plans for development where practical and confirm limits/terms before commercial operation.

## 3. Logical modules

- **Clients & CRM:** client organisations, contacts, sites, relationship history and follow-up.
- **Engagements:** scope, sites, team, milestones and lifecycle.
- **Standards Library:** framework metadata, controlled editions and NIKO-authored guidance.
- **Assessments & Audits:** assessment scope, question sets, responses, observations and review.
- **Documents & Evidence:** private file storage, metadata, versions and reusable evidence links.
- **Findings & Corrective Actions:** technical review, approval, release, action updates and verification.
- **Reports & Analytics:** report assembly, review, immutable release and operational metrics.
- **Communication:** Telegram bot notifications and client messaging; deliberately last in the delivery sequence.

## 4. Domain flow

Client → engagement → scope and framework edition → assessment question → response → evidence link → observation/finding → recommendation → corrective action → verification → report.

CRM activity and engagement history provide the business context around this delivery flow. Evidence is a reusable record; join tables associate it with multiple questions, requirements, observations or findings without duplicating file objects.

## 5. Application boundaries

Recommended boundaries for future refactoring:
- `auth/`: identity integration and session helpers
- `access/`: workspace, engagement and record-level authorisation
- `clients/`: client records, contacts, sites and CRM activity
- `engagements/`: scope, membership, milestones and lifecycle
- `frameworks/`: frameworks, editions, requirements and questions
- `assessments/`: assessments, responses and reviews
- `evidence/`: metadata, upload lifecycle and evidence links
- `documents/`: document records, versions and extraction
- `findings/`: observations, classification and release
- `actions/`: corrective actions, updates and verification
- `reports/`: report assembly, review and release
- `analytics/`: operational metrics
- `audit/`: audit event recording and review
- `communications/`: Telegram adapter and inbox, only in final phase

Keep business rules in server-side domain/service functions rather than scattering them through UI components.

## 6. Security model

- Resolve the authenticated user on the server for every protected operation.
- Check workspace membership and engagement membership before reading or writing records.
- Apply database-level row security where supported, in addition to application checks.
- Use composite foreign keys or equivalent constraints to prevent cross-tenant and cross-engagement relationships.
- Keep object buckets private; never expose permanent public URLs for customer evidence.
- Validate file type, size and upload permissions; add malware scanning before commercial rollout.
- Keep secrets out of source control and client bundles.
- Record release, revocation, approval, verification and permission changes in audit history.
- Test negative access cases, not only successful user journeys.

**Current security gap:** the core migration notes that RLS is deferred until a server-side request-context strategy is wired. RLS and comprehensive cross-tenant negative tests are not complete. Do not use real client evidence until this gap is closed.

## 7. Release and audit design

A release is an explicit, attributable event. A release record should identify the entity, version/snapshot, actor, timestamp and release status. Revocation must not erase the historical fact that the record was previously released.

Do not use a polymorphic entity UUID without integrity controls as the only link for release history. Prefer typed release tables or entity-specific release records with durable snapshots and database constraints.

Audit events should be append-only to ordinary application roles. Consider stronger tamper-evidence and external retention for production. Do not log secrets or unnecessary sensitive file contents.

## 8. Environment strategy

- Local development: local environment variables and isolated development database/storage.
- Shared testing: separate development/test resources and synthetic or approved test data.
- Commercial production: separate accounts/projects, production secrets, backups, monitoring, retention and access review.

Never use real client assessment evidence in an unapproved development environment.

## 9. Delivery sequence

1. Foundation, sign-in, workspace tenancy, authorisation and audit controls.
2. Clients & CRM.
3. Engagements.
4. Standards Library.
5. Assessments & Audits.
6. Documents & Evidence.
7. Findings & Corrective Actions.
8. Reports & Analytics.
9. Security and pilot hardening.
10. Telegram notifications and client conversations.

## 10. Decisions to validate

- Exact authentication-to-user identity mapping and account lifecycle.
- Final workspace and engagement access model for NIKO and client users.
- Detailed role/permission matrix and RLS request context.
- File size/type limits, storage lifecycle and malware scanning.
- Framework source licensing and edition governance.
- Retention, backup, recovery and data residency expectations for commercial use.
