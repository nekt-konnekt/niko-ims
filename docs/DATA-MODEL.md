# NIKO CONSULT — Data Model and Security

**Status:** Logical model plus development schema at `db/migrations/0001_core_schema.sql`. This is not a production security sign-off.

## 1. Modelling rules

- Use relational tables for core business entities and explicit join tables for many-to-many relationships.
- Give tenant-owned records a workspace scope and, where applicable, an engagement scope.
- Use immutable framework versions and preserve the version used by each assessment.
- Preserve evidence, document and report history rather than overwriting prior versions.
- Use database constraints to prevent records from different workspaces or engagements being linked accidentally.
- Enforce authorisation in server-side operations and at the database layer where practical.

## 2. Schema areas present in migration 0001

The current migration defines structures for:
- Identity and tenancy: `workspaces`, `app_users`, `workspace_members`
- Client and engagement: `clients`, `sites`, `departments`, `engagements`, `engagement_sites`, `engagement_members`
- Framework library: `frameworks`, `framework_versions`, `requirements`, `assessment_questions`, `engagement_frameworks`
- Assessment: `assessments`, `assessment_responses`
- Evidence: `evidence`, `evidence_files`, `response_evidence`, `observation_evidence`, `finding_evidence`
- Findings and actions: `observations`, `findings`, `finding_requirements`, `corrective_actions`, `action_updates`, `action_verifications`
- Governance: `record_releases`, `audit_logs`

The presence of a table means only that a schema foundation exists. It does not mean a complete UI, service, permission model or workflow has been implemented.

## 3. Additional domain capabilities still required

The product requirements also call for client contacts and CRM activity, richer engagement milestones and assignments, document records and versions, recommendations, assessment reviews, report records/releases, analytics and communication preferences. Inspect the live schema and migration history before introducing these structures; do not assume they already exist.

## 4. Key relationships

- A workspace contains members and client records.
- A client can have multiple sites and engagements.
- An engagement has members, a defined scope and selected framework versions.
- A framework version contains requirements; requirements may have assessment questions.
- An assessment is tied to an engagement and the exact framework versions in scope.
- Assessment responses reference questions and can link to reusable evidence records.
- Evidence can be linked to multiple responses, observations or findings.
- An observation may be reviewed and classified as a finding; it is not automatically a nonconformity.
- Findings can link to requirements and lead to corrective actions.
- Corrective actions have attributable updates and verification events.
- Reports should be assembled from approved records and released as preserved versions.

## 5. Visibility and lifecycle

Use explicit visibility states:
- `internal_draft`
- `internal_review`
- `approved_for_release`
- `released_to_client`
- `revoked`

The exact state machine should be defined per record type. A state field alone is not a substitute for a durable release event and access check.

Client queries must return only records explicitly released to that client/engagement. Internal notes and drafts must be denied by default. A client response or action update is a separate record and must not mutate the original consultant conclusion.

## 6. Integrity and isolation requirements

- Include `workspace_id` on tenant-owned records where practical.
- Include `engagement_id` on engagement-scoped records.
- Use composite unique constraints and foreign keys such as `(workspace_id, id)` to enforce scope consistency.
- Validate that referenced sites belong to the same client/workspace as the engagement.
- Ensure evidence links cannot connect records from unrelated engagements unless an explicit shared-evidence policy permits it.
- Index common access paths: workspace, engagement, site, status, owner, due date and framework requirement.
- Handle nullable uniqueness deliberately.
- Use database transactions for approval/release and corrective-action verification workflows.

## 7. Audit requirements

Audit events should capture actor, effective role, workspace and engagement context, entity type and identifier, action, timestamp, relevant before/after metadata and request/correlation identifier. Avoid unnecessary sensitive content.

Application users should not be able to update or delete audit history through ordinary application flows. Record releases, revocations, framework changes, role changes, approvals, verification decisions and report publication.

## 8. Security implementation warning

Migration 0001 explicitly defers RLS until a server-side request-context strategy is wired. RLS and comprehensive cross-tenant negative tests remain outstanding according to the current development status. Do not treat composite foreign keys alone as complete tenant security.

Before production, review exact data types, deletion policies, composite constraints, indexes, RLS policies, transaction boundaries, audit immutability and automated cross-tenant tests.
