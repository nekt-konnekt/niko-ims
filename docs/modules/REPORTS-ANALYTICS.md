# Reports & Analytics — NIKO CMS Module Guide

**Implementation status:** Dashboard metrics only  
**Purpose:** Developer handover and delivery guide

## Current implementation

The dashboard reads basic live counts for active engagements, sites, open findings and actions not yet verified. Report generation, publication and meaningful analytics are not implemented.

## Required implementation

Build report templates and draft assembly from approved assessment/findings/action data; allow lead consultant review and approval; create immutable report releases and version history; provide export (PDF first); build filters and metrics for engagement pipeline, delivery status, findings by classification, overdue actions and workload; ensure metrics respect workspace permissions.

## Security and data rules

Reports must be generated from approved/released source records and show scope, edition/version and report date. Preserve the exact released report. Do not expose internal notes or unreleased findings in client reports. Analytics must enforce workspace and role access.

## Acceptance criteria

A lead consultant can assemble, review, approve and release a report; users can retrieve the correct released version; dashboards reconcile to source records and do not leak another workspace's information.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
