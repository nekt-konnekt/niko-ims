# Standards Library — NIKO CMS Module Guide

**Implementation status:** Partial  
**Purpose:** Developer handover and delivery guide

## Current implementation

Framework metadata is seeded for ISO 9001, ISO 14001, ISO 45001, WIMS, ISCC and RSPO. The interface supports edition registration (inactive by default) and entry of NIKO-authored assessment criteria linked to an edition.

## Required implementation

Confirm exact controlled editions, scheme/scope variants and licences; add edition approval/activation governance; manage requirement hierarchy and NIKO-authored questions/guidance; map applicability to engagements; prevent edition mutation after assessments use it; record source references and review dates.

## Security and data rules

Do not reproduce copyrighted ISO or scheme content without permission. Keep source text separate from NIKO-authored interpretation and questions. Only authorised internal roles may maintain the catalogue. Never mark an edition active until its source, licence, edition and applicability are verified.

## Acceptance criteria

An authorised library editor can register an edition, attach source metadata, add original assessment criteria, submit for review and activate only after approval. An engagement retains the exact edition it started with.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
