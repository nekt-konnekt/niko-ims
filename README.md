# NIKO CONSULT — Integrated Management System Consulting Platform

**NIKO CMS** is the consulting operations platform being developed for **NIKO CONSULT**. It brings client relationships, consulting engagements, standards governance, assessments, evidence, findings, corrective actions and operational reporting into one workspace.

The platform is designed to support consultants and client teams throughout the management-system improvement lifecycle—from initial engagement and gap assessment through implementation support, internal audit, corrective action, readiness review and continual improvement.

> **Product boundary:** NIKO CMS is a consulting and assessment management platform. It does not certify organisations, issue certificates, replace certification bodies or regulators, or make professional compliance decisions on behalf of consultants.

The GitHub repository remains named `niko-ims` for continuity with existing integrations.

---

## At a glance

| | |
|---|---|
| Product | NIKO CONSULT Consulting Management System (NIKO CMS) |
| Repository | `nekt-konnekt/niko-ims` |
| Development branch | `development` |
| Application | Next.js 16, React 19 and TypeScript |
| Authentication | Clerk |
| Database | Neon PostgreSQL |
| File storage | Cloudflare R2 integration (configuration and end-to-end validation pending) |
| Hosting | Vercel |
| Styling | Tailwind CSS |

## Product capabilities

The platform is organised around the following consulting workflows:

| Module | Purpose | Current status |
|---|---|---|
| **Clients & CRM** | Manage client organisations, contacts, sites and relationship activity. | In progress |
| **Engagements** | Define scope, objectives, framework coverage, delivery teams, milestones and deliverables. | In progress |
| **Standards Library** | Govern framework records, controlled editions, requirements and NIKO-authored assessment guidance. | In progress; controlled editions and content still need to be populated |
| **Assessments & Audits** | Set up assessments, capture responses and observations, and support review and approval. | In progress |
| **Documents & Evidence** | Register evidence, associate it with assessment records and findings, and manage private files. | Initial workflows implemented; storage configuration and security validation remain |
| **Findings & Corrective Actions** | Review findings, assign actions, record root cause and corrective plans, track progress and verify completion. | Initial internal workflow implemented |
| **Reports & Analytics** | View operational delivery metrics and assessment/action summaries. | Internal dashboard implemented; client report publishing remains |
| **Workspace Settings** | View workspace identity and integration configuration status. | Initial settings screen implemented |
| **Telegram integration** | Support opt-in notifications and client conversations. | Deferred to the final product phase |

Module status describes the current development state, not a production-readiness certification. See [Development Status](docs/DEVELOPMENT-STATUS.md) for implementation detail and outstanding work.

## Supported frameworks and schemes

The initial framework catalogue covers:

- **ISO 9001** — Quality Management Systems
- **ISO 14001** — Environmental Management Systems
- **ISO 45001** — Occupational Health and Safety Management Systems
- **ISCC** — the applicable International Sustainability and Carbon Certification scheme and system
- **RSPO** — the applicable Roundtable on Sustainable Palm Oil standard or certification system
- **Client-specific Integrated Management Systems (IMS)** — included only where a client already has a controlled IMS, and provides its applicable scope, edition and usage permissions

ISCC and RSPO are scheme families, not single universal checklists. The applicable scheme, standard, scope and edition must be selected for each engagement. Framework catalogue metadata does not mean that licensed standard content or assessment-ready editions have been loaded.

**Copyright and licensing:** Only reproduce standard or scheme content where NIKO CONSULT has the appropriate licence or permission. Keep source references distinct from NIKO-authored interpretations, guidance and assessment questions.

## Product principles

1. **One authoritative record:** NIKO CMS is the system of record for consulting delivery.
2. **Private by default:** Internal consultant notes, draft observations and preliminary conclusions must not become client-visible automatically.
3. **Explicit release:** Client-facing records require an authorised, attributable release action.
4. **Server-side security:** Workspace, engagement and role permissions must be enforced on the server and verified at the database boundary—not only hidden in the interface.
5. **Traceability:** Findings, corrective actions, evidence and reports should remain linked to their source records and retain meaningful history.
6. **Professional oversight:** Consultants remain responsible for technical judgement, assessment conclusions and recommendations.
7. **Field usability:** The application is being designed for responsive use on desktop browsers and mobile devices.

## Technology

- [Next.js](https://nextjs.org/) 16 and [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Clerk](https://clerk.com/) for authentication and organisation context
- [Neon](https://neon.tech/) for PostgreSQL
- [Cloudflare R2](https://developers.cloudflare.com/r2/) for planned private evidence-object storage
- [Vercel](https://vercel.com/) for hosting and preview deployments
- [GitHub Actions](https://github.com/features/actions) for repository checks

The project uses free tiers and open-source tooling during development where practical. Review provider limits, licensing and commercial terms before a production launch.

## Getting started

### Prerequisites

- Node.js (use a current LTS release)
- npm
- A Clerk development application
- A Neon PostgreSQL development database
- Cloudflare R2 credentials when testing evidence-file storage

### 1. Clone the repository

```bash
git clone https://github.com/nekt-konnekt/niko-ims.git
cd niko-ims
git checkout development
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env.local
```

Populate the required values in `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key for the selected environment |
| `CLERK_SECRET_KEY` | Clerk server-side secret key |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `R2_ACCOUNT_ID` | Cloudflare account identifier |
| `R2_ACCESS_KEY_ID` | R2 access key |
| `R2_SECRET_ACCESS_KEY` | R2 secret access key |
| `R2_BUCKET_NAME` | Private R2 bucket name |
| `NEXT_PUBLIC_APP_URL` | Application URL; defaults to `http://localhost:3000` in the example |

Use development credentials locally. Keep secrets in local environment files or deployment secret stores; never commit them or paste them into issues, pull requests or chat.

### 4. Prepare the database

Review the migration files in `db/migrations/` and the [data model and security notes](docs/DATA-MODEL.md) before applying schema changes.

Apply migrations to a development database only, in the documented order. Do not assume that a migration has been applied merely because its SQL file exists. Confirm the target database and branch before executing database changes.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available scripts

```bash
npm run dev        # Start the local development server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript checks
npm run build      # Create a production build
npm run start      # Run the production server locally
```

## Repository structure

```text
.
├── app/                 # Next.js routes, pages and server actions
├── components/          # Shared interface components
├── db/
│   └── migrations/      # PostgreSQL schema migrations
├── docs/
│   ├── modules/         # Module-level requirements and implementation guides
│   ├── ARCHITECTURE.md  # Application architecture
│   ├── DATA-MODEL.md    # Data model and security considerations
│   ├── DEVELOPMENT-STATUS.md
│   └── PRD.md           # Product requirements
├── lib/                 # Shared application and database utilities
├── public/              # Static assets
└── .env.example         # Environment variable template
```

## Security and development data

This project is under active development. Do not use real client information until tenant isolation, role enforcement, evidence storage, audit coverage, retention and backup/restore procedures have been reviewed and tested.

Until then:

- Use synthetic development records only.
- Do not commit credentials, tokens or private keys.
- Do not upload confidential client documents, site photographs or personal data.
- Keep evidence objects private and issue access only through authorised, time-limited links.
- Do not expose internal consultant notes or draft conclusions to client users.
- Test cross-workspace access denial and role boundaries before a client pilot.

## Development workflow

- Use `development` for ongoing feature work.
- Read the relevant module guide before changing a module.
- Inspect the current schema and server-side authorisation patterns before changing database logic.
- Keep changes scoped, reviewed and covered by lint, typecheck and production-build checks.
- Update [Development Status](docs/DEVELOPMENT-STATUS.md) and the relevant module guide when implementation status changes.
- Do not begin Telegram implementation until the core consulting modules are stable and security-reviewed.

## Documentation

- [Product Requirements Document](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data Model & Security](docs/DATA-MODEL.md)
- [Development Status & Next Steps](docs/DEVELOPMENT-STATUS.md)
- [Module Guides](docs/modules/)
- [QHSE Consulting Delivery](docs/modules/qhse-consulting-delivery.md)
- [Telegram Integration Plan](docs/TELEGRAM-INTEGRATION.md)

## Roadmap

The delivery sequence prioritises a secure and dependable consulting workflow:

1. Complete authentication, workspace tenancy, role-based authorisation and audit controls.
2. Finish client and CRM maintenance workflows.
3. Complete engagement lifecycle and team management.
4. Populate and govern controlled standards editions and assessment guidance.
5. Complete assessment, audit and review workflows.
6. Harden private document and evidence storage.
7. Complete findings, corrective actions and verification.
8. Deliver reviewed, versioned reports and operational analytics.
9. Complete pilot hardening: security tests, backups, monitoring, retention and mobile usability.
10. Implement Telegram notifications and client conversations as the final phase.

---

**Maintained by NIKO CONSULT.**  
For product scope, implementation status and technical decisions, refer to the documentation linked above.
