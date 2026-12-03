# NIKO IMS — Data Model and Security

**Status:** Logical model; not a production migration or final SQL schema.

## 1. Modelling rules

- Use relational tables for core business entities and explicit join tables for many-to-many relationships.
- Give tenant-owned records a workspace scope and, where applicable, an engagement scope.
- Use immutable framework versions and preserve the version used by each assessment.
- Preserve evidence, document and report history rather than overwriting prior versions.
- Use database constraints to prevent records from different workspaces or engagements being linked accidentally.

## 2. Logical entities

### Identity and tenancy
- `workspaces`
- `users`
- `workspace_members`
- `roles`
- `permissions`
- `member_roles`
- `engagement_members`

### Client and engagement
- `clients`
- `sites`
- `departments`
- `engagements`

### Framework library
- `frameworks`
- `framework_versions`
- `requirements`
- `assessment_questions`
- `requirement_relationships`

### Assessment
- `assessments`
- `assessment_scopes`
- `assessment_responses`
- `assessment_reviews`

### Evidence and documents
- `evidence`
- `evidence_files`
- `evidence_links`
- `documents`
- `document_versions`
- `document_extractions`

### Findings and corrective actions
- `observations`
- `findings`
- `finding_requirements`
- `recommendations`
- `corrective_actions`
- `action_updates`
- `action_verifications`

### Risk, reporting and governance
- `risks`
- `risk_controls`
- `risk_assessments`
- `reports`
- `report_releases`
- `record_releases`
- `audit_logs`
- `comments`
- `notifications`

## 3. Key relationships

- A workspace contains members and client records.
- A client can have multiple sites and engagements.
- An engagement has members, a defined scope and one or more selected framework versions.
- A framework version contains requirements; requirements may have assessment questions.
- An assessment is tied to an engagement and the exact framework versions in scope.
- Assessment responses reference questions and can link to reusable evidence records.
- Evidence can be linked to multiple requirements, questions, observations or findings.
- An observation may be reviewed and classified as a finding; it is not automatically a nonconformity.
- Findings can link to multiple requirements and lead to recommendations and corrective actions.
- Corrective actions have attributable updates and one or more verification events.
- Reports are assembled from approved records and released as preserved versions.

## 4. Visibility and lifecycle

Use explicit visibility states, for example:
- `internal_draft`
- `internal_review`
- `approved_for_release`
- `released_to_client`
- `revoked`

The exact state machine should be defined per record type. A state field alone is not a substitute for a durable release event and access check.

Client queries must return only records explicitly released to that client/engagement. Internal notes and drafts must be denied by default. A client response or action update is a separate record and must not mutate the original consultant conclusion.

## 5. Integrity and isolation requirements

- Include `workspace_id` on tenant-owned records where practical.
- Include `engagement_id` on engagement-scoped records.
- Use composite unique constraints and foreign keys such as `(workspace_id, id)` and `(engagement_id, id)` to enforce scope consistency.
- Validate that referenced sites belong to the same client/workspace as the engagement.
- Ensure evidence links cannot connect records from unrelated engagements unless an explicit shared-evidence policy permits it.
- Index common access paths: workspace, engagement, site, status, owner, due date and framework requirement.
- Handle nullable uniqueness deliberately; ordinary PostgreSQL UNIQUE constraints treat NULL values as distinct unless configured otherwise.
- Use database transactions for approval/release and corrective-action verification workflows.

## 6. Audit requirements

Audit events should capture:
- Actor and effective role
- Workspace and engagement context
- Entity type and entity identifier
- Action performed
- Timestamp
- Relevant before/after metadata, avoiding unnecessary sensitive content
- Correlation/request identifier where useful

Application users should not be able to update or delete audit history through ordinary application flows. Record releases, revocations, framework changes, role changes, approvals, verification decisions and report publication.

## 7. Implementation warning

This document describes the intended domain model. It is not ready to be applied directly to a production database. Before migrations are written, produce a reviewed ERD and schema with exact data types, deletion policies, composite constraints, indexes, row-level security policies, transaction boundaries and automated cross-tenant security tests.