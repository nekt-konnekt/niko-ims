# Findings & Corrective Actions — NIKO CMS Module Guide

**Implementation status:** Initial internal findings review and corrective-action workflow committed; client release and client-side action ownership are not implemented  
**Purpose:** Developer handover and delivery guide

## Current implementation

- Internal findings are created from assessment responses and linked to the originating observation and requirement.
- Reviewer roles can approve an internal draft finding; approval does not release it to client workspaces.
- Approved findings can create corrective actions with title, expected outcome and due date.
- Internal corrective-action register shows client, engagement, finding, owner, due date and status.
- Action owners/consultants can add progress updates and submit an action for verification.
- Reviewer roles can verify, reject or request more information; decisions are stored in action_verifications and audited.
- Verified/cancelled actions can be reopened by reviewers.
- All current screens and actions are restricted to the internal workspace and scope queries by workspace.

## Known limitations

- No explicit client release, client portal visibility, client-side owner assignment or client-submitted progress/evidence workflow yet.
- Action owner assignment currently defaults to the authenticated creator; add a controlled internal member selector.
- Finding review currently approves the internal record only; add a separate release action that writes immutable record_releases snapshots.
- Add evidence links to action updates, due-date reminders, overdue filters, cancellation controls and stronger concurrency/transaction boundaries before commercial use.

## Required implementation

Build private observation capture; link evidence and requirements; reviewer classification and finding approval; recommendations; explicit client release with immutable snapshot; client response and action owner assignment; due dates and progress updates; evidence submission; NIKO verification, rejection or request for more information; reopen/cancel controls and complete audit history.

## Security and data rules

Internal drafts and preliminary observations must never be client-visible by default. Client updates must not overwrite NIKO's original conclusion. Release and verification must be server-authorised and transactional. Scope every query by workspace and engagement.

## Acceptance criteria

A consultant can record an observation, submit it for review, approve and release a finding, assign a corrective action, receive client updates and verify completion. Client users see only released findings and actions assigned/shared with them.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
