# NIKO CONSULT
## Consulting Management System

One platform for managing the consulting business: clients and CRM, engagements, assessments and audits, standards, evidence, corrective actions, reports and analytics.

NIKO CONSULT Consulting Management System (NIKO CMS) is the working product name. The repository remains named `niko-ims` for continuity with existing integrations.

## Product modules

- **Clients & CRM** — client organisations, contacts, sites and relationship history.
- **Engagements** — consulting projects, scope, delivery dates, teams and status.
- **Assessments & Audits** — assessment plans, framework requirements, questions, responses, observations and review.
- **Standards Library** — ISO 9001, ISO 14001, ISO 45001, optional client-specific IMS (only where the client has one), ISCC and RSPO; controlled editions and NIKO-authored assessment guidance.
- **Documents & Evidence** — secure document storage, evidence capture, versioning and traceable links to assessments.
- **Corrective Actions** — findings, recommendations, action ownership, updates and verification.
- **Reports & Analytics** — reviewed reports, engagement performance and operational insight.
- **Telegram integration** — automated notifications and client conversations. **This is the final planned module**, after the core consulting modules are stable.

## Product principles

- NIKO CMS is the authoritative system of record.
- Internal consultant working notes are private by default. Client visibility requires an explicit, authorised release.
- Workspace and engagement access must be enforced on the server, not merely hidden in the interface.
- Evidence and reports must retain traceable history.
- The system supports consulting and assessment work; it does not certify organisations or replace professional judgement, regulators or certification bodies.
- Load standards content only where NIKO has the appropriate licence or permission. Prefer NIKO-authored guidance and controlled source references.

## Current implementation snapshot

The repository contains a Next.js 16 / TypeScript application, Clerk integration points, Neon PostgreSQL access, a core schema migration, workspace synchronisation, a dashboard, client/site workflows, engagement workflows and a standards-library interface.

Implemented workflows are still partial. Assessments, secure evidence upload, findings/action workflows and report production require further implementation. See [Development Status](docs/DEVELOPMENT-STATUS.md) and the module guides under [docs/modules](docs/modules/).

## Development stack

- Next.js and TypeScript
- Tailwind CSS
- Clerk authentication
- Neon PostgreSQL
- Cloudflare R2 planned for private object storage
- Vercel hosting
- GitHub source control

Use free tiers and open-source tooling for development where practical. Confirm provider limits and terms before commercial use. Keep credentials out of source control and use environment variables or deployment secrets.

## Recommended build order

1. Secure application foundation: authentication, workspace tenancy, authorisation and audit controls.
2. Clients & CRM.
3. Engagements.
4. Standards Library.
5. Assessments & Audits.
6. Documents & Evidence.
7. Findings, Corrective Actions and Verification.
8. Reports & Analytics.
9. Telegram notifications and client conversations.

## QHSE consulting delivery\n\nNIKO CMS supports NIKO CONSULT's consulting lifecycle from client onboarding and engagement planning through gap assessment, implementation support, internal audit, corrective action, readiness review, certification-body coordination and ongoing improvement. NIKO CONSULT does not issue certifications. See [QHSE Consulting Delivery](docs/modules/qhse-consulting-delivery.md).\n\n## Documentation

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model and security](docs/DATA-MODEL.md)
- [Development status and next steps](docs/DEVELOPMENT-STATUS.md)
- [Module implementation guides](docs/modules/)
- [Telegram integration — deferred final phase](docs/TELEGRAM-INTEGRATION.md)

## Development data policy

Use synthetic data only until tenant isolation, authorisation, secure storage, retention and backup controls have been reviewed and tested. Do not commit credentials, customer records, assessment evidence, photographs, proprietary standards or confidential client material.
