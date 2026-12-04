# NIKO CONSULT — Vercel Deployment Guide

## Project

- Vercel project: `niko-ims`
- GitHub repository: `nekt-konnekt/niko-ims`
- Team: Nekt-Konnekt
- Production branch: `main`
- Framework: Next.js 16
- Hosting plan at setup: Hobby

## Required environment variables

Configure these in Vercel → Project → Settings → Environment Variables.

| Variable | Purpose | Where to configure |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk public application key | Preview and Production separately |
| `CLERK_SECRET_KEY` | Clerk server-side secret | Preview and Production separately |
| `DATABASE_URL` | Neon PostgreSQL connection string | Preview and Production separately |
| `NEXT_PUBLIC_APP_URL` | Canonical application URL | Optional; use the matching URL for each environment |

Never paste secrets into chat, commit them to GitHub, or reuse production keys in Preview. Start with the Clerk development instance and the Neon development branch for preview testing. Keep Production variables unset until a production Clerk instance and production database are deliberately provisioned.

## Deployment flow

1. Push reviewed changes to a feature or development branch to obtain a Preview deployment.
2. Confirm GitHub Actions passes lint, TypeScript and production build.
3. Test authentication, workspace selection, server-side permissions and database access on Preview.
4. Only merge to `main` when the change is approved for production.
5. Verify the Vercel deployment is READY and check runtime logs after release.

## First deployment record

The Vercel project was linked to the repository on 2026-12-04. Initial deployment:

- Deployment ID: `dpl_CiqfdQSbHmA7MPT3AosKadidANyP`
- Source commit: `f57bca73dfb3c75fb95732a7a60c6e2081ee74d9`
- URL: `https://niko-o1dugod8l-nekt-s-projects.vercel.app`
- Initial deployment: `READY` (confirmed by Vercel). Stable alias: `https://niko-ims.vercel.app`

The URL is live and can be used to show the visual shell. It is not yet an interactive client demo: Vercel currently has zero environment variables configured, so Clerk authentication and Neon data access are not connected. Configure development Clerk keys and the Neon development connection, then verify sign-in and workspace access before demonstrating workflows.

## Demo data and privacy

Use synthetic clients, sites, engagements, assessments, evidence and actions only. Never upload Wilmar's actual assessment records, photographs, documents or personal data until tenant isolation, storage access, retention and backup controls have been reviewed.

## Branch strategy

- `main` is connected to Vercel's Production environment.
- `development` was created from the reviewed main state on 2026-12-04. Use this branch for ongoing implementation and Preview deployments.
- Merge to `main` only after CI passes and the change is approved for production.
