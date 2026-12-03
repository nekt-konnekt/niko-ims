# NIKO IMS — Architecture

**Status:** Proposed architecture baseline

## 1. Architecture principles

1. Model the assessment lifecycle as connected relational records, not one large JSON document.
2. Treat workspace and engagement boundaries as security boundaries.
3. Keep NIKO-private content separate from client-released content.
4. Preserve historical versions and decisions.
5. Keep provider-specific services behind replaceable adapters.
6. Build the responsive web experience before native mobile or offline capability.

## 2. Proposed system

- **Web application:** Next.js + TypeScript
- **UI:** Tailwind CSS + shadcn/ui
- **Relational database:** PostgreSQL on Neon
- **Authentication:** Clerk
- **Object storage:** Cloudflare R2
- **Hosting:** Vercel
- **Source control:** GitHub

This is the planned development stack, not a statement that provider accounts or infrastructure have been created. Free plans are for development and testing only; confirm current limits and terms before use.

## 3. Logical components

### Web application
Provides consultant and client experiences, server-side workflows, validation and permission-aware data access.

### Identity and access
Clerk handles authentication. Application membership, role assignment and engagement permissions remain application-domain data. Do not assume authentication metadata alone is sufficient authorisation.

### Database
PostgreSQL stores organisations, engagements, framework versions, assessment records, evidence metadata, findings, actions, releases and audit events.

### Object storage
R2 stores binary objects such as photographs and documents. PostgreSQL stores metadata and relationships, not file bytes. Objects remain private; access is mediated through authorised server-side operations and short-lived signed URLs.

### Search
Start with PostgreSQL indexes and full-text search for document metadata and extracted text. Consider a dedicated search or vector service only when measured needs justify it.

## 4. Domain flow

Framework version → requirement → assessment question → assessment response → evidence link → observation/finding → recommendation → corrective action → verification → report release.

Evidence is a reusable record. Join tables associate evidence with multiple assessment questions, requirements and findings without duplicating file objects.

## 5. Application boundaries

Suggested code boundaries:
- `auth/`: identity integration and session helpers
- `access/`: workspace, engagement and record-level authorisation
- `organisations/`: clients, sites and departments
- `engagements/`: scope, membership and lifecycle
- `frameworks/`: frameworks, editions, requirements and questions
- `assessments/`: assessments, responses and reviews
- `evidence/`: metadata, upload lifecycle and evidence links
- `documents/`: document records, versions and extraction
- `findings/`: observations, classification and release
- `actions/`: corrective actions, updates and verification
- `risks/`: risk registers and controls
- `reports/`: report assembly, review and release
- `audit/`: audit event recording and review

Keep business rules in server-side domain/service functions rather than scattering them through UI components.

## 6. Security model

- Resolve the authenticated user on the server for every protected operation.
- Check workspace membership and engagement membership before reading or writing records.
- Apply database-level row security where supported, in addition to application checks.
- Use composite foreign keys or equivalent constraints to prevent cross-tenant and cross-engagement relationships.
- Keep object buckets private; never expose permanent public URLs for customer evidence.
- Validate file type, size and upload permissions; consider malware scanning before commercial rollout.
- Keep secrets out of source control and client bundles.
- Record release, revocation, approval, verification and permission changes in the audit history.
- Test negative access cases, not only successful user journeys.

## 7. Release and audit design

A release is an explicit, attributable event. A release record should identify the entity, the version/snapshot made visible, the actor, timestamp and release status. Revocation must not erase the historical fact that the record was previously released.

Do not use a polymorphic entity UUID without integrity controls as the only link for release history. Prefer typed release tables or entity-specific release records with durable snapshots and database constraints.

Audit events should be append-only to application roles. Consider stronger tamper-evidence and external retention for production. Do not log secrets or unnecessary sensitive file contents.

## 8. Environment strategy

- Local development: local environment variables and isolated development database/storage.
- Shared testing: separate development/test resources and synthetic or approved test data.
- Commercial production: separate accounts/projects, production secrets, backups, monitoring, retention and access review.

Never use real Wilmar assessment evidence in a public repository or an unapproved development environment.

## 9. Delivery sequence

1. Repository and documentation baseline.
2. Next.js application shell and local development workflow.
3. Authentication, workspace membership and authorisation foundation.
4. Client, site, department and engagement management.
5. Framework library and assessment engine.
6. Evidence and document management.
7. Observation, finding and controlled release workflow.
8. Corrective actions and verification.
9. Reports, audit review and pilot hardening.

## 10. Decisions still to validate

- Exact authentication-to-user identity mapping and account lifecycle.
- Final workspace and engagement tenancy model.
- Whether client and NIKO users share a workspace with strict scopes or use separate workspaces connected by engagement access.
- File size/type limits and upload workflow.
- Framework source licensing and edition governance.
- Retention, backup, recovery and data residency expectations for commercial use.