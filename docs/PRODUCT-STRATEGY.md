# NIKO CONSULT — Product Strategy

**Product identity:** NIKO CONSULT | Integrated Management System Consulting Platform  
**Repository:** `nekt-konnekt/niko-ims`  
**Decision status:** Accepted  
**Delivery approach:** Consulting-first; client digital IMS capability is a future expansion

## 1. Product direction

NIKO IMS is NIKO CONSULT's internal consulting delivery platform. It supports the work NIKO CONSULT performs for client organisations: client and site administration, engagement planning, management system implementation consulting, standards-based assessments and audits, evidence management, findings, corrective actions, review, reporting and controlled client access.

The platform is not itself a certification body, does not issue certifications and does not replace professional judgement, regulators or accredited certification bodies.

The correct product identity is:

**NIKO CONSULT | Integrated Management System Consulting Platform**

## 2. Distinguish the consulting platform from a client's IMS

NIKO IMS and a client's operational Integrated Management System are related but distinct concepts.

- **NIKO IMS:** the platform NIKO CONSULT uses to manage consulting delivery and client engagements.
- **Client IMS:** the management system that a client organisation owns, operates or is developing with NIKO CONSULT's support.
- **Standards and schemes:** external standards or certification schemes that may be applicable to a client's IMS or engagement, such as ISO 9001, ISO 14001, ISO 45001, ISCC and RSPO.
- **Engagement:** the defined consulting assignment through which NIKO CONSULT provides implementation, integration, assessment, auditing, readiness or improvement services.

A client IMS may have its own name, scope, procedures, governance and operating model. WIMS refers specifically to **Wilmar Integrated Management System** in the Wilmar client context. It is not a generic NIKO CONSULT framework or a synonym for a water management system. Do not hardcode WIMS as a universal framework or catalogue item.

Where a client has an existing IMS, its name, scope, controlled documentation, applicable standards and permissions should be recorded as client-specific information. Where a client does not yet have an IMS, NIKO CONSULT may provide IMS implementation and integration as a consulting service.

## 3. Two-layer strategy

### Layer 1 — NIKO IMS consulting delivery platform (current priority)

Deliver and harden the internal consulting platform first:

1. Clients, contacts and operational sites.
2. Consulting engagements, scope, team assignments, milestones and deliverables.
3. Standards and certification-scheme catalogue with controlled editions and applicability.
4. IMS implementation and integration consulting tracked as engagement work.
5. Assessments and audits with attributable responses and evidence.
6. Technical review and approval of observations/findings.
7. Corrective-action ownership, updates and verification.
8. Report preparation, approval and explicit release.
9. Client access limited to information deliberately released to that client.
10. Append-only or tamper-evident audit history and verified workspace isolation.

The consulting platform is the MVP. Complete and security-test its core workflows before broadening the product.

### Layer 2 — Client Digital IMS (future expansion)

After the consulting platform is reliable, consider optional dedicated digital IMS environments for clients who need operational software to manage their own systems. Potential capabilities include:

- Controlled policies, procedures and documents.
- Risks, opportunities and operational controls.
- Objectives, targets and performance indicators.
- Incidents, nonconformities and improvement actions.
- Responsibilities, approvals and management reviews.
- Operational compliance records and continual improvement.

This future layer is not required for the current MVP. It should be separately scoped, validated with clients and commercially evaluated before implementation. Not every consulting client should be required to adopt or subscribe to a digital IMS environment.

## 4. Architecture principles for future expansion

The current data model should remain consulting-first while avoiding assumptions that prevent future client IMS capabilities.

- Keep client organisations, engagements, client IMS profiles, standards/schemes and framework editions as distinct domain concepts.
- Allow a client to have zero, one or multiple client IMS profiles over time, if validated by actual use cases.
- Do not model a client IMS as an ISO standard, certification scheme or framework edition.
- Link consulting engagements to the relevant client IMS profile when applicable; allow engagements that do not concern an existing client IMS.
- Keep standards and certification schemes reusable across clients while preserving edition, source, licensing, scope and applicability controls.
- Preserve NIKO-private working content separately from client-approved and explicitly released information.
- Keep workspace and engagement authorisation server-enforced, with database constraints and row-level security as appropriate.
- Do not create a second tenant or database per client solely to represent a client IMS. Any future isolation model requires a separate security and architecture decision.
- Avoid speculative tables and UI for future operational IMS features until the client use case and workflow are validated.

## 5. Onboarding implications

Client onboarding should capture the services NIKO CONSULT is being asked to provide and the client's current management-system context.

Service selections may include:
- IMS implementation and integration.
- ISO or scheme certification readiness consulting.
- Internal auditing.
- Gap assessment.
- Compliance assessment.
- Ongoing IMS support and improvement.

Capture the client's IMS context separately:
- Does the organisation currently operate an IMS?
- What is the IMS name, if one exists?
- What is its scope and which sites does it cover?
- Which standards or schemes are applicable?
- Is the work a new implementation, integration, assessment, audit or improvement engagement?
- Which controlled client documents and permissions may NIKO CONSULT use?

Onboarding should create or update the client profile and help an administrator create the appropriate consulting engagement. It must not imply that selecting a service automatically creates a certification, declares compliance or provisions a separate digital IMS product.

## 6. Delivery guardrails

- Finish the existing consulting MVP and its acceptance scenario before implementing Layer 2.
- Resolve authentication configuration, workspace isolation, role permissions, RLS and negative access tests before real client data is used.
- Complete secure evidence handling and explicit client-release workflows before a live client pilot.
- Do not use Wilmar's real documents or assessment evidence as development fixtures without authorisation.
- Load WIMS requirements only from authorised Wilmar materials and preserve the client's source, scope and permissions.
- Respect licensing and copyright for ISO standards and certification-scheme materials; distinguish licensed source content from NIKO-authored guidance.
- Do not describe planned or partially implemented capabilities as live.

## 7. Immediate implementation sequence

1. Stabilise Clerk authentication and workspace resolution in the development preview.
2. Complete server-side role and workspace/engagement authorisation, RLS strategy and cross-tenant negative tests.
3. Finish client, contact and site maintenance.
4. Finish engagement lifecycle, scope and delivery management.
5. Complete controlled framework editions and client-specific IMS context.
6. Complete assessment, evidence, finding review and corrective-action workflows.
7. Complete report approval, immutable release and client-facing access.
8. Run the complete MVP acceptance scenario using synthetic data.
9. Harden the pilot before onboarding real client information.
10. Revisit the Client Digital IMS layer only after the consulting platform passes the acceptance scenario.

## 8. Decision summary

NIKO CONSULT will build and operate NIKO IMS first as its consulting delivery platform. Client IMS implementation and integration are services delivered through that platform. A client's own digital IMS environment is a future optional product capability, not part of the current MVP.
