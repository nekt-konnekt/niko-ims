# Standards Library — NIKO CMS Module Guide

**Implementation status:** Partial — edition detail and clause/question authoring workflow committed  
**Purpose:** Developer handover and delivery guide

## Current implementation

Framework metadata is seeded for ISO 9001, ISO 14001, ISO 45001, WIMS, ISCC and RSPO. The interface supports edition registration, mandatory source/licence/applicability metadata, edition detail, hierarchical clause/requirement authoring, multiple NIKO-authored assessment questions per requirement, submission for review, lead consultant/administrator approval and activation, retirement, and governance history. New clauses/questions can only be added while the edition is an inactive draft. The catalogue links each edition to its clause-management screen. Governance actions are recorded in a framework-version audit table. Migration 0003 adds edition governance metadata and prevents changing edition identity once requirements or engagements reference it.

## Required implementation

Confirm exact controlled editions, scheme/scope variants and licences; add edit/deactivate workflows for draft questions and clauses; support framework-to-framework mappings; add edition change notes and review reminders; enforce immutable requirement/question snapshots when assessments are created; provide bulk import with validation; reconcile any legacy active versions.

## Security and data rules

Do not reproduce copyrighted ISO or scheme content without permission. Keep source text separate from NIKO-authored interpretation and questions. Only authorised internal roles may maintain the catalogue. Never mark an edition active until its source, licence, edition and applicability are verified.

## Acceptance criteria

An authorised editor can register an inactive edition with source, licence and applicability details, add hierarchical clauses and multiple original NIKO questions, inspect the governance history and submit it for review. Only an owner, administrator or lead consultant can approve and activate a pending edition or retire an approved edition. Each governance transition is audited. An edition identity cannot be changed after it is referenced by an engagement or criteria.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.


## Current implementation increment — 2026-12-04

- Added `/standards/[versionId]` edition detail with edition control metadata, clause hierarchy, assessment questions and governance history.
- Added draft-only actions to add top-level or nested requirements and multiple questions per requirement. Parent clauses are checked to belong to the selected edition.
- Updated the catalogue to link each edition to its clause/question workspace.
- Updated the original quick criterion action to create its requirement and first question in one SQL statement and reject non-draft editions.
- No actual ISO, WIMS, ISCC or RSPO controlled edition text has been imported. Framework metadata is not evidence of licence, applicability or assessment readiness.
- Still outstanding: draft edit/deactivation, bulk import, framework mappings, formal review reminders, assessment snapshots and end-to-end tests.
