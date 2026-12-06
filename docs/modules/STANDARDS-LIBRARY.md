# Standards Library — NIKO CMS Module Guide

**Implementation status:** Partial — edition detail and clause/question authoring workflow committed  
**Purpose:** Developer handover and delivery guide

## Current implementation

Framework metadata is seeded for ISO 9001, ISO 14001, ISO 45001, WIMS, ISCC and RSPO. The interface supports edition registration, mandatory source/licence/applicability metadata, edition detail, hierarchical clause/requirement authoring, multiple NIKO-authored assessment questions per requirement, submission for review, lead consultant/administrator approval and activation, retirement, and governance history. New clauses/questions can only be added while the edition is an inactive draft. The catalogue links each edition to its clause-management screen. Governance actions are recorded in a framework-version audit table. Migration 0003 adds edition governance metadata and prevents changing edition identity once requirements or engagements reference it.

## Required implementation

Confirm exact controlled editions, scheme/scope variants and licences; add requirement deactivation and verify draft question editing/deactivation; support framework-to-framework mappings; add edition change notes and review reminders; enforce immutable requirement/question snapshots when assessments are created; provide bulk import with validation; reconcile any legacy active versions.

## Security and data rules

Do not reproduce copyrighted ISO or scheme content without permission. Keep source text separate from NIKO-authored interpretation and questions. Only authorised internal roles may maintain the catalogue. Never mark an edition active until its source, licence, edition and applicability are verified.

## Acceptance criteria

An authorised editor can register an inactive edition with source, licence and applicability details, add hierarchical clauses and multiple original NIKO questions, inspect the governance history and submit it for review. Only an owner, administrator or lead consultant can approve and activate a pending edition or retire an approved edition. Each governance transition is audited. An edition identity cannot be changed after it is referenced by an engagement or criteria.

## CI verification — 2026-12-04

The latest GitHub Actions run passed dependency installation and lint (with two unused-import warnings) but failed TypeScript checking. Errors are currently reported in the dashboard and shared auth helper (`protect` is not available on the inferred Clerk auth type), engagement page Neon query casts, and a nullable input value in the standards catalogue. The production build was skipped. These are the immediate engineering blockers; do not mark the module complete until typecheck and build pass.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.


## Current implementation increment — 2026-12-04

- Added `/standards/[versionId]` edition detail with edition control metadata, clause hierarchy, assessment questions and governance history.
- Added draft-only actions to add top-level or nested requirements and multiple questions per requirement. Parent clauses are checked to belong to the selected edition.
- Updated the catalogue to link each edition to its clause/question workspace.
- Updated the original quick criterion action to create its requirement and first question in one SQL statement and reject non-draft editions.
- No actual ISO, WIMS, ISCC or RSPO controlled edition text has been imported. Framework metadata is not evidence of licence, applicability or assessment readiness.
- Draft question editing/deactivation and clause/question authoring actions are implemented for inactive draft editions. Still outstanding: requirement deactivation, bulk import, framework mappings, formal review reminders, immutable assessment snapshots and end-to-end tests.

## Framework Library 2.0 catalogue increment — 2026-12-06

- Added additive migration 0011 with catalogue classification metadata: framework type, domain, tier, sector, catalogue status, official-source URL placeholder and client-specific flag.
- Seeded 15 ISO framework identities: ISO 9000, 9001, 14001, 14004, 14005, 45001, 45002, 19011, 31000, 31010, 22000, 50001, 55001, ISO/IEC 27001 and ISO 22301. Existing ISCC and RSPO records are classified as external schemes.
- Kept the generic IMS entry explicitly client-specific. WIMS is not seeded as a global standard; a Wilmar IMS belongs in the client-specific IMS area when that client relationship is configured.
- Classified vocabulary, guidance, auditing and risk-guidance records separately from requirements standards. ISO 9000 is vocabulary; ISO 19011 is auditing guidance; ISO 31000 and ISO 31010 are risk guidance.
- Added edition lineage fields for superseded edition reference, change notes, source verification timestamp and withdrawal timestamp.
- Updated the existing catalogue cards to show tier, type, domain and sector while preserving the existing module route and responsive shell.
- The migration seeds framework identities only. It deliberately does not create current edition records or copy ISO/ISCC/RSPO standard text. Editions must be verified against their official publisher and the applicable licence before they are registered and activated.
- The development Neon branch has migration 0011 applied. No production database has been changed.
- Outstanding: search/filter controls, detailed edition history UI, client adoption records and engagement-level immutable framework snapshots, bulk import, official source links and verified edition population, plus CI/typecheck/build and end-to-end verification.
