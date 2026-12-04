# Findings & Corrective Actions — NIKO CMS Module Guide

**Implementation status:** Schema foundation  
**Purpose:** Developer handover and delivery guide

## Current implementation

Migration 0001 includes observations, findings, finding-requirement/evidence links, corrective actions, action updates and action verifications. End-to-end screens and workflows are not yet complete.

## Required implementation

Build private observation capture; link evidence and requirements; reviewer classification and finding approval; recommendations; explicit client release with immutable snapshot; client response and action owner assignment; due dates and progress updates; evidence submission; NIKO verification, rejection or request for more information; reopen/cancel controls and complete audit history.

## Security and data rules

Internal drafts and preliminary observations must never be client-visible by default. Client updates must not overwrite NIKO's original conclusion. Release and verification must be server-authorised and transactional. Scope every query by workspace and engagement.

## Acceptance criteria

A consultant can record an observation, submit it for review, approve and release a finding, assign a corrective action, receive client updates and verify completion. Client users see only released findings and actions assigned/shared with them.

## Delivery note

Update this guide and `docs/DEVELOPMENT-STATUS.md` whenever implementation changes. Before coding, inspect the live schema, existing server actions, Clerk workspace context and current migration history. Do not infer that a database table means the feature is complete.
