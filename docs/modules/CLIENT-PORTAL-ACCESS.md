# NIKO IMS — Client Portal Access Architecture

**Status:** Approved product/security direction; implementation pending
**Branch:** development

## Product boundary

NIKO IMS is an internal NIKO CONSULT management system with a separate, limited client-facing portal. It is not a public SaaS product and public registration is not permitted.

- NIKO CONSULT staff use the internal workspace and its staff-only dashboard.
- Client representatives use the client portal and can access only the client organisation to which they have been explicitly invited.
- External consultants use the client portal with access limited to the specific engagement(s) to which NIKO CONSULT has assigned them.
- A client or external consultant must never gain internal dashboard access through a copied URL, a Clerk organisation switch, or possession of another user's link.

## Invitation and unique-link policy

A unique invitation link is created for one named recipient and one access scope. The link is an invitation/acceptance mechanism, not a permanent bearer credential.

Requirements:
- Only authorised NIKO CONSULT staff can create, resend, revoke or inspect invitations.
- Each invitation is bound to a recipient email address, user type, client, and (for external consultants) one or more explicitly assigned engagements.
- Store only a cryptographic hash of the invitation token. Generate tokens with a cryptographically secure random source.
- Invitation tokens are single-use, expire, and can be revoked. Do not put client IDs, engagement IDs, roles, or other authority-bearing data in a trusted URL parameter.
- Accepting an invitation requires the recipient to authenticate with Clerk and verify/control the invited email address. A copied link alone must not grant access.
- On acceptance, create or activate an application-level portal membership tied to the exact client and permitted engagement scope. Never infer access from email domain, organisation name, slug, or a user-selected workspace.
- Revoke portal membership and outstanding invitations when access is withdrawn.

## Portal authorization model

Use application-level portal memberships rather than treating each client as a NIKO staff workspace.

- Client representative: client-wide read access only to explicitly released client-facing records and approved collaboration features for that client.
- External consultant: access only to assigned engagement(s), approved engagement deliverables, and explicitly permitted collaboration/actions. No access to other clients or unassigned engagements.
- NIKO staff: internal access remains governed by the trusted NIKO CONSULT Clerk organisation and staff roles.
- Internal consultant notes, draft assessments, unreleased findings, internal relationship activity, audit/security data and staff administration remain private.
- Client-visible content must be explicitly released by an authorised NIKO staff member. A record's existence or a portal membership must not imply release.

## Technical enforcement

- Keep the internal route group and client portal route group separate (for example, /dashboard/** and /portal/**).
- Enforce authentication and domain authorization on the server for every page, server action, route handler, file operation and data query. Hiding links in the UI is not authorization.
- Derive the actor from the verified Clerk session. Resolve portal membership from the database; never trust client-supplied workspace, client, engagement, role or membership IDs.
- Every portal query must scope by the resolved membership and client/engagement association. Use deny-by-default checks and explicit negative tests.
- Keep file objects private. Issue short-lived downloads only after checking portal membership, record release state and object relationship.
- Keep staff and portal authorization distinct. Do not let selecting an arbitrary Clerk organisation create a client portal membership or grant client data access.
- Add audit events for invitation creation, resend, acceptance, revocation, membership changes, record release/revocation and sensitive portal access.

## Delivery sequence

1. Inspect Clerk sign-up/invitation configuration and keep public sign-up closed. Verify the trusted internal organisation ID and staff role mapping.
2. Add database tables/migration for portal invitations and client/engagement-scoped portal memberships, including expiry, revocation, acceptance and audit fields.
3. Add staff-only invitation management to the internal client/engagement screens.
4. Add invitation acceptance with Clerk authentication and verified-email matching.
5. Build the separate portal shell and read-only client/engagement views using released records only.
6. Add narrowly scoped collaboration and evidence submission only after the read-only portal passes security tests.
7. Test copied links, expired/revoked/used invitations, wrong-email acceptance, unauthorised sign-up, client-to-client isolation, unassigned engagement access, internal-route denial, and direct server-action/API access.

## Release gate

Do not expose real client data or send live portal invitations until the migration, deployed Clerk configuration, server-side authorization, private file access, and cross-client/engagement negative tests have all been verified. Use synthetic data during development.