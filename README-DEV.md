# Local development

## Requirements

- Node.js 20.9 or later
- npm
- A free-tier Clerk development application
- A free-tier Neon development database

## Setup

1. Clone this repository.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add the Clerk development publishable and secret keys.
5. Add the Neon development PostgreSQL connection string as `DATABASE_URL`.
6. Run `npm run dev` and open http://localhost:3000.

Do not commit `.env.local` or paste secrets into issues, chat, or source files.

## Current state

This is the first application shell. The dashboard contains clearly labelled pilot setup placeholders; it does not yet read live customer or assessment data. The Neon connection helper is present, but no schema migration has been applied. Workspace membership, tenant isolation and row-level security must be implemented and tested before storing real client information.

## Useful commands

- `npm run dev` — local development
- `npm run lint` — lint
- `npm run typecheck` — TypeScript validation
- `npm run build` — production build check
