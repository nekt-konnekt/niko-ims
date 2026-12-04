# Assessments & Audits — NIKO CMS Module Guide

**Implementation status:** First execution workflow committed; database prerequisites not yet applied to Neon  
**Purpose:** Developer handover and delivery guide

## Current implementation

Migration 0001 provides assessment and response tables. The first UI increment adds an assessment register, engagement-based setup, question/response workspace, progress calculation, private assessor notes, submit-for-review, return-for-changes and approval. Each NIKO assessment criterion now also creates one linked assessment question. Migration 0004 adds optional site scope and review-event history.

## Required implementation

Still required: assessment site selector filtered dynamically by selected engagement; department-level scope; assessor/team assignment; evidence upload/linking; observations and findings from responses; immutable completed snapshots and controlled reopening; stronger permission matrix and audit coverage; client-safe released views.

## Security and data rules

Validate that assessment, engagement, framework version, requirement and question are consistent. Keep assessor notes internal by default. Client access must require explicit release of permitted records. Prevent changes to completed/released assessment snapshots without a new version or controlled reopening.

## Acceptance criteria

An internal consultant can create an assessment from an eligible engagement, capture a response for each loaded question, save internal assessor notes, submit a complete assessment for review, and receive reviewer feedback or approval. Client workspaces are currently denied access to this internal assessment screen. Evidence capture, site-filtered scope and full end-to-end verification remain outstanding.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
