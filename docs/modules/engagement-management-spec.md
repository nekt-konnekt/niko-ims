# QHSE Consulting Engagement Management — Implementation Specification

## Product model
NIKO IMS is NIKO CONSULT's internal consulting operations platform. NIKO CONSULT manages client relationships and consulting delivery. It is not a certification body and does not issue certificates.

## Extensible standards and certification schemes
Do not hard-code the product to a closed list of certification schemes. The catalogue must support:
- ISO 9001 — Quality Management.
- ISO 14001 — Environmental Management.
- ISO 45001 — Occupational Health and Safety.
- Client-specific IMS — optional, only where a client already has an integrated management system and provides its controlled scope, edition and documents.
- ISCC.
- RSPO.
- Other certifications, standards, schemes and client-specific requirements added by authorised NIKO CONSULT administrators.

Each catalogue entry has a type (standard, certification_scheme, client_ims, or other), owner/publisher, code, name, description, applicable sector, source/reference, active state and metadata. Do not imply all catalogue entries are ISO standards. Each engagement can select multiple catalogue entries. Client IMS is optional and may reference client-controlled documents rather than a public catalogue edition.

## Engagement aggregate
An engagement belongs to one client and NIKO CONSULT internal workspace. It has a human-readable reference, title, service type, scope statement, objectives, status, priority, start date, target completion date, actual completion date, commercial reference, currency/fee fields where supported, created/updated metadata and audit history.

Statuses: draft, planned, active, on_hold, completed, cancelled, archived. Only authorised internal roles may change status. Record status transitions and reasons.

## Related records
- Engagement framework selections: selected catalogue entry, controlled edition/reference, scope notes, applicability and dates.
- Engagement sites: one or more client operating locations.
- Consultant assignments: user, delivery role, allocation, start/end dates.
- Deliverables: name, description, owner, due date, status, acceptance/review state, linked evidence.
- Milestones: name, description, due date, completion date, owner, status.
- Activity/audit events: actor, event type, entity, timestamp and structured metadata.

## Security and tenancy
The initial product is internal-only for NIKO CONSULT. Every record is scoped to the internal workspace and client. Do not create a separate client Clerk organisation or grant client users access as part of this increment. Future client portal access must be explicit, least-privilege and scoped to only the relevant client and engagement. Never trust client/workspace IDs submitted by the browser; resolve access from authenticated server-side identity and membership. Do not enable RLS until the application database request-context strategy is implemented and tested.

## Acceptance criteria
1. Create an engagement for an existing CRM client.
2. Edit title, scope, objectives, priority, dates and status with server-side validation.
3. Select multiple standards/schemes, including administrator-added catalogue entries; IMS selection is optional.
4. Add multiple client sites and consultant assignments.
5. Track deliverables and milestones.
6. Display engagement progress and upcoming overdue work.
7. Maintain an auditable activity timeline for material changes.
8. Enforce internal NIKO CONSULT authorisation server-side.
9. Preserve existing CRM and standards library behaviour.
10. Do not present NIKO CONSULT as the certifier; external certification decisions remain with the relevant independent certification body.

## Delivery sequence
A. Inspect current CRM/client, users, sites and engagement schemas and existing UI patterns.
B. Implement additive database migration and indexes/constraints.
C. Implement server-side actions and authorisation.
D. Implement engagement list, create/edit and detail screens.
E. Add framework/scheme multi-select, sites and consultant assignment.
F. Add milestones, deliverables and timeline.
G. Run typecheck, lint, tests and preview deployment; fix regressions before declaring done.
