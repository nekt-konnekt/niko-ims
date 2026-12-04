# Clients & CRM — NIKO CMS Module Guide

**Implementation status:** Partial  
**Purpose:** Developer handover and delivery guide

## Current implementation

The application has a workspace-scoped client register with create/list behaviour, client profile pages, site registration/listing, client contact creation/listing, and a client relationship activity timeline. Contacts support name, role, email, phone and primary-contact flag. Activity supports call, email, meeting, site visit, note and follow-up records, optionally associated with a contact.

## Required implementation

Add client edit/archive with safe lifecycle rules; contact edit/deactivate and primary-contact uniqueness; contact verification; relationship owner; activity edit/correction policy; explicit follow-up completion and overdue queue; internal-only note visibility; search and filters; client overview linking sites and engagements. Add audit events and ensure CRM data is not exposed to client-workspace members.

## Security and data rules

Client records are workspace-scoped. Never trust submitted workspace IDs. Validate every site/contact relationship against the same client and workspace. Keep internal relationship notes private. Add audit events for important changes.

## Acceptance criteria

An authorised consultant can create a client, add sites and contacts, record a client interaction and follow-up, and see the relationship timeline. A user in another workspace cannot read or change any of it. The current UI supports contact/activity creation and listing; editing, deactivation, follow-up completion and full cross-tenant tests remain outstanding.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
