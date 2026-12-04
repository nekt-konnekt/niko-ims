# Documents & Evidence — NIKO CMS Module Guide

**Implementation status:** Schema foundation  
**Purpose:** Developer handover and delivery guide

## Current implementation

Migration 0001 includes evidence metadata, evidence file metadata and links from evidence to assessment responses, observations and findings. Actual private object storage and upload/download workflows are not complete.

## Required implementation

Integrate private object storage (Cloudflare R2 is planned); implement authorised upload intents and short-lived downloads; validate file size/type and checksum; store object keys only; build evidence register and document register; support versions, metadata, capture date/source, uploader and review status; link one evidence record to multiple permitted records; add retention and deletion workflows.

## Security and data rules

Never use public buckets or permanent public file URLs. Verify workspace and engagement access on every upload/download. Validate file content and metadata; malware scanning is required before commercial rollout. Do not send confidential evidence through Telegram. Preserve historical versions and audit file access.

## Acceptance criteria

An authorised user can upload a file privately, find it in the register, link it to multiple assessment records, and download it only with permission. A user from another workspace cannot access the object even if they know its identifier.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
