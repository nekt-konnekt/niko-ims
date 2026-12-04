# Clients & CRM — NIKO CMS Module Guide

**Implementation status:** Partial  
**Purpose:** Developer handover and delivery guide

## Current implementation

The current application has a workspace-scoped client register with create/list behaviour, client profile pages, and site registration/listing associated with a client. It is not yet a complete CRM.

## Required implementation

Add client edit/archive with safe lifecycle rules; contacts with role and verified contact details; relationship owner; interaction/activity timeline; meeting and follow-up records; notes with internal-only visibility; search and filters; client overview linking sites and engagements.

## Security and data rules

Client records are workspace-scoped. Never trust submitted workspace IDs. Validate every site/contact relationship against the same client and workspace. Keep internal relationship notes private. Add audit events for important changes.

## Acceptance criteria

A consultant can create and maintain a client, add multiple sites and contacts, record an interaction and follow-up, and see a consolidated client history. A user in another workspace cannot read or change any of it.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
