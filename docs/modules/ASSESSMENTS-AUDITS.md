# Assessments & Audits — NIKO CMS Module Guide

**Implementation status:** Schema foundation  
**Purpose:** Developer handover and delivery guide

## Current implementation

Migration 0001 includes assessment and response structures and links responses to framework questions. A complete assessment UI and execution workflow have not yet been implemented.

## Required implementation

Build assessment creation from an engagement and its selected framework editions; define site/department scope; generate or select question sets; assign lead assessor and contributors; capture status, response, evidence reference and private assessor notes; support not assessed/conforming/partially conforming/nonconforming/not applicable/opportunity; add review, return and completion workflow; preserve history.

## Security and data rules

Validate that assessment, engagement, framework version, requirement and question are consistent. Keep assessor notes internal by default. Client access must require explicit release of permitted records. Prevent changes to completed/released assessment snapshots without a new version or controlled reopening.

## Acceptance criteria

A consultant can plan an assessment, execute it on desktop/mobile, save progress, attach evidence, submit for review and complete it. A reviewer can return or approve it. A client cannot access private assessment notes.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
