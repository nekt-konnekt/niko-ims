# Standards Library — NIKO CMS Module Guide

**Implementation status:** Partial  
**Purpose:** Developer handover and delivery guide

## Current implementation

Framework metadata is seeded for ISO 9001, ISO 14001, ISO 45001, WIMS, ISCC and RSPO. The interface supports edition registration, mandatory source/licence/applicability metadata, NIKO-authored assessment criteria, submission for review, lead consultant/administrator approval and activation, and retirement. Governance actions are recorded in a framework-version audit table. Migration 0003 adds edition governance metadata and prevents changing edition identity once requirements or engagements reference it.

## Required implementation

Confirm exact controlled editions, scheme/scope variants and licences; add richer requirement hierarchy and question authoring/editing; support framework-to-framework mappings; add edition-specific change notes and formal review reminders; enforce immutable requirement/question snapshots once assessments are created; reconcile any previously active versions when migration 0003 is applied.

## Security and data rules

Do not reproduce copyrighted ISO or scheme content without permission. Keep source text separate from NIKO-authored interpretation and questions. Only authorised internal roles may maintain the catalogue. Never mark an edition active until its source, licence, edition and applicability are verified.

## Acceptance criteria

An authorised editor can register an inactive edition with source, licence and applicability details, add original NIKO criteria and submit it for review. Only an owner, administrator or lead consultant can approve and activate a pending edition or retire an approved edition. Each governance transition is audited. An edition identity cannot be changed after it is referenced by an engagement or criteria.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
