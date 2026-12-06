# Engagements — NIKO CMS Module Guide

**Implementation status:** Partial  
**Purpose:** Developer handover and delivery guide

## Current implementation

The current application supports draft engagement creation, listing and a detail view. Creation supports client assignment, optional site selection, dates and selected framework versions.

## Required implementation

Add edit/archive; controlled status transitions (draft, active, on hold, completed, archived); consultant/team assignments; engagement scope and deliverables; milestones and due dates; activity history; validation that selected sites belong to the selected client; clear engagement-level access rules.

## Security and data rules

Every engagement belongs to one workspace and one client in that workspace. Sites, framework versions and assigned members must be validated server-side. Do not allow client users to alter NIKO scope or internal planning fields without an explicit permission.

## Acceptance criteria

An authorised consultant can create, update, staff, activate, pause and complete an engagement; see its sites, scope and activity; and be denied access when not authorised.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.


## Delivery ownership and progress

Engagement managers (workspace owners, admins and lead consultants) can assign milestone and deliverable owners from the existing engagement team, update milestone progress, and move deliverables through submission and reviewer decision states. Accepted or rejected deliverables record the reviewing app user and timestamp. Each update is added to engagement activity history. No migration is required because migration 0008 already defines the required fields. Verify role permissions, team ownership validation, audit events, CI and authenticated browser behaviour before release.
