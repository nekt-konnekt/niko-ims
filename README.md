# NIKO CONSULT Management System

NIKO CMS is a multi-client Integrated Management System assessment and compliance platform for NIKO CONSULT and its clients. It brings assessment requirements, field evidence, findings, corrective actions, verification and reporting into one traceable workspace.

## Product purpose

Help consultants plan and conduct management-system assessments across multiple organisations, sites and frameworks, while giving clients a controlled workspace to respond to approved findings and manage corrective actions.

NIKO CMS is an assessment and management-support tool. It does not certify organisations, replace regulators or certification bodies, or make professional compliance decisions on behalf of consultants.

## Initial scope

The first release is intended to support:

- ISO 9001, ISO 14001 and ISO 45001
- WIMS, ISCC and RSPO, configured against the applicable authorised scheme or standard version
- Client, engagement, site and department management
- Assessment questions and responses
- Field observations and evidence capture
- Findings, recommendations and corrective actions
- Review, release and verification workflows
- Traceable assessment reports and audit history

Initial pilot context: Wilmar, with Biase Plantation, Eyop Plantation and Calaro Mill as candidate sites. These are setup targets, not claims about assessment results.

## Product modules

- Client relationship management (CRM)
- Consulting engagements and delivery
- Standards and frameworks library
- Assessments, audits, findings and corrective actions
- Evidence, documents and reporting
- Client communication through Telegram notifications and messaging

Telegram is a communication channel, not the system of record. Formal records, approved evidence, findings, decisions and deliverables remain in NIKO CMS.

## Telegram client communication

The approved direction is Telegram for automated notifications and client messaging. The initial integration will use a Telegram bot with explicit client opt-in and secure account linking. A client must start the bot before it can receive direct bot messages. Use one-time, expiring connection tokens; never link accounts by an unverified username alone. Store message metadata and relevant conversation records against the client and engagement, with consent, access controls, retention rules and audit history. Sensitive evidence and formal approvals must be submitted and retained in the authenticated CMS workspace.

## Core workflow

`Framework requirement → assessment question → response → evidence → observation/finding → recommendation → corrective action → verification → report`

Evidence should be reusable across multiple requirements without duplicating the underlying upload.

## Development stack

The planned development stack uses free tiers and open-source tools where practical:

- Next.js and TypeScript
- Tailwind CSS and shadcn/ui
- Neon PostgreSQL
- Clerk authentication
- Cloudflare R2 object storage
- Vercel hosting
- GitHub source control

Free-tier availability, limits and terms can change. This stack is for development and testing; paid plans can be adopted for commercial operation. Keep provider-specific integrations behind clear interfaces to make future migration practical.

## Repository status

This repository is being established with product and architecture documentation first. Application code, infrastructure resources and provider accounts have not yet been provisioned.

## Documentation

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model and security](docs/DATA-MODEL.md)

## Security and data handling

Do not commit credentials, environment files, customer records, assessment evidence, photographs, proprietary standards or confidential Wilmar material. Load framework content only from sources NIKO is authorised to use. Store secrets in local environment variables or deployment-provider secret managers.

## Development status

The initial milestone is the secure application foundation: workspace tenancy, identity and permissions, client/site/engagement management, and a reliable audit trail.