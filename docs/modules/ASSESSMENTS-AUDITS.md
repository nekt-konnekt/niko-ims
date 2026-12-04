# Assessments & Audits — NIKO CMS Module Guide

**Implementation status:** First execution and assessment-to-finding workflow committed; verification in progress  
**Purpose:** Developer handover and delivery guide

## Current implementation

- Assessment register and engagement-based assessment creation.
- Loads NIKO-authored assessment questions from active framework editions attached to the engagement.
- Captures conforming, partially conforming, nonconforming, not applicable and opportunity responses.
- Stores private assessor notes and calculates completion progress.
- Supports submit-for-review, return-for-changes and reviewer approval with event history.
- Supports optional assessment site scope from the engagement's assigned sites.
- Adds an assessment follow-through workspace to record objective observations and create draft findings/recommendations from a specific assessment response.
- Findings are linked to the originating assessment response and requirement. New observations/findings default to `internal_draft`; there is no automatic client release.

## Data model additions

Migration 0005 adds `assessment_observations` to connect assessment responses to observations and adds `findings.recommendation`. The relationship is workspace-scoped with composite foreign keys. Apply migrations in numerical order; do not assume a Git commit means a migration has been applied.

## Required implementation

Still required: dynamic site/department selection at assessment setup; assessor/team assignment; secure evidence upload and reusable evidence linking; finding review/classification and controlled client release; immutable completed snapshots and controlled reopening; finer-grained permission checks; RLS and cross-tenant tests; full end-to-end tests.

## Security and data rules

Validate that assessment, engagement, framework version, requirement and question are consistent. Keep assessor notes, observations and draft findings internal by default. Client access must require explicit release of permitted records. Prevent changes to completed/released assessment snapshots without a new version or controlled reopening. All mutations must be workspace-scoped and attributable in audit history.

## Acceptance criteria

An internal consultant can create an assessment from an eligible engagement, capture a response for each loaded question, save private notes, submit for review, receive feedback or approval, and create a private observation/finding linked to the originating response and requirement. Client workspaces must not access these internal screens. Evidence upload, client release and full e2e verification remain outstanding.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and migration history. Do not infer that a database table means the feature is complete.
