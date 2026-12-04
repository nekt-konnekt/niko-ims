# Documents & Evidence — NIKO CMS Module Guide

**Implementation status:** Initial private upload and register workflow committed; R2 credentials and bucket configuration required before end-to-end uploads can run.
**Purpose:** Developer handover and delivery guide

## Implemented

- Evidence register scoped to the active internal Clerk organisation.
- Evidence detail page with metadata, description editing and linked assessment/finding references.
- Direct browser-to-private-Cloudflare-R2 uploads using short-lived, server-generated presigned PUT URLs.
- Server-side upload intent and completion checks; completion verifies object existence, stored content type and actual object size.
- 15 MB application upload limit and allowlist for PDF, JPG, PNG, WEBP, TXT, CSV, DOCX, XLSX and PPTX.
- Evidence metadata and file object keys stored in the existing Neon evidence and evidence_files tables.
- Optional links to one assessment response and one finding during upload; both links are constrained to the selected engagement and active workspace.
- Downloads are issued through a workspace-authorised endpoint with 60-second presigned GET URLs.
- Upload and download-link issuance events are written to audit_logs.
- No public bucket or permanent public file URL is used.

## Required environment

Set these server-side Vercel/local environment variables:

- R2_ACCOUNT_ID
- R2_ACCESS_KEY_ID
- R2_SECRET_ACCESS_KEY
- R2_BUCKET_NAME

Create a private R2 bucket and an R2 API token limited to Object Read & Write on that bucket. Never use account-wide credentials if a bucket-scoped token is available. Do not expose these variables with a NEXT_PUBLIC_ prefix.

Configure the bucket CORS policy to allow browser PUT requests from the exact local development origin and the NIKO CMS Vercel preview/production origins. Allow the PUT method and Content-Type request header. Do not enable public bucket access.

## Upload flow

1. The authenticated consultant requests an upload intent.
2. The server checks Clerk workspace, internal workspace classification, role, file MIME allowlist and declared size.
3. The server generates an opaque workspace-prefixed object key and a 5-minute presigned PUT URL.
4. The browser uploads directly to R2 with the signed content type.
5. The completion endpoint verifies the object using R2 HeadObject, checks actual size/content type, then writes evidence metadata, file metadata, optional response/finding links and an audit event in one Neon statement.
6. A download request re-checks the active workspace against the evidence row, records the request and redirects to a 60-second presigned GET URL.

## Security boundaries and remaining hardening

- All current UI/API routes are restricted to the trusted internal workspace; client-portal evidence access is not implemented.
- The current allowlist and R2 metadata checks do not replace file-signature inspection or malware scanning. Add quarantine/scanning before commercial use.
- A failed metadata completion can leave an unregistered object in R2. Add an orphan cleanup process and lifecycle policy.
- The current uploader links one assessment response and one finding per upload. Add a post-upload multi-link manager and observation links.
- Add content hashing/checksum verification, immutable file versions, retention controls, legal hold, deletion approvals and richer provenance (capture date/source).
- The application limit is checked before upload and again at completion. R2 presigned PUT itself is not a strict upload-size policy; add abuse controls and orphan cleanup.
- Do not send confidential evidence through Telegram.

## Acceptance checks

- An internal editor can upload an allowed file to a private bucket and see it in the evidence register.
- A user without a Clerk session cannot request upload or download access.
- A user in another Clerk organisation cannot access the evidence record by guessing its UUID.
- A viewer can download only evidence in the active internal workspace.
- Invalid engagement/response/finding associations are rejected.
- Oversized or mismatched objects are not registered.

## Delivery note

The schema foundation already exists in migration 0001; no new database migration is required for this first workflow. Do not infer that the module is production-ready until R2 is configured and the full upload/download tests pass. Update this guide and docs/DEVELOPMENT-STATUS.md whenever implementation changes.
