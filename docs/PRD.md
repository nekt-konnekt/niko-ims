# NIKO CONSULT — Consulting Management System
## Product Requirements Document

**Status:** Product baseline for MVP delivery  
**Audience:** NIKO CONSULT product, design and engineering  
**Release target:** Controlled consulting pilot

## 1. Product vision

One platform for managing the consulting business: client relationships, engagements, standards, assessments, evidence, findings, corrective actions, reports and operational insight.

NIKO CMS supports the work of consultants and client teams. It does not certify organisations, replace regulators or certification bodies, or make professional compliance decisions on behalf of consultants.

## 2. Product modules and outcomes

1. **Clients & CRM:** Maintain client organisations, contacts, sites, key relationships, interactions and follow-up activities.
2. **Engagements:** Plan and manage consulting work, scope, sites, framework coverage, consultants, milestones and delivery status.
3. **Assessments & Audits:** Plan assessments, execute questions against selected framework editions, capture responses and observations, and complete technical review.
4. **Standards Library:** Maintain framework metadata, controlled editions, applicability and NIKO-authored assessment guidance.
5. **Documents & Evidence:** Capture and manage controlled documents and evidence, with secure storage, version history and traceable links.
6. **Corrective Actions:** Convert approved findings into owned actions, track updates and verify effectiveness/completion.
7. **Reports & Analytics:** Produce reviewed, versioned reports and provide operational visibility into consulting delivery.
8. **Telegram integration:** Send opt-in notifications and support client conversations through a bot. This is the final module after core operations are complete.

## 3. Users and access contexts

### NIKO CONSULT
- Owner / Administrator
- Lead Consultant
- Consultant
- Technical Reviewer
- Document Controller

### Client organisation
- Client Administrator
- QHSE / Management Representative
- Department Manager
- Action Owner
- Document Contributor
- Management Viewer

Roles must be scoped to workspace and, where appropriate, engagement membership. A single global role is insufficient.

## 4. Visibility model

Two distinct information spaces are required:

**NIKO Internal:** private consultant notes, preliminary observations, draft conclusions, internal recommendations and working documents.

**Client Approved:** records explicitly reviewed and released for client access, including approved findings, released evidence, agreed corrective actions, progress updates and published reports.

Private information must never become client-visible by default. Release actions must record who released the record, when, and the version/snapshot released. Client users may respond to findings and update assigned actions but cannot edit the original NIKO technical conclusion.

## 5. Core workflows

### Client and CRM
Create client → register contacts and sites → record interactions and commitments → assign relationship owner → schedule follow-up.

### Engagement delivery
Create engagement → select client and sites → define scope and framework editions → assign delivery team → manage milestones and status.

### Assessment and audit
Create assessment → select engagement scope → generate question set from controlled framework editions → assign assessors → record responses and evidence references → review → complete.

### Observation and finding
Capture private observation → link relevant requirements and evidence → technical review → classify as finding or other outcome → approve → explicitly release to client.

### Corrective action
Assign action → client owner submits updates/evidence → NIKO reviewer verifies → close or return for further work. Preserve updates and verification decisions.

### Reporting
Build draft from approved records → lead consultant reviews → approve and release report → preserve released version.

### Telegram (last phase)
Verified contact opts in and links bot → receive permitted notifications → exchange client messages with assigned consultants. The CMS remains the system of record.

## 6. Initial framework scope

- ISO 9001
- ISO 14001
- ISO 45001
- WIMS
- ISCC
- RSPO

Do not treat ISCC or RSPO as one universal checklist. Configure the applicable scheme, standard, scope and edition for each engagement. Load WIMS requirements only from authorised Wilmar materials. Confirm applicable ISO editions for each engagement. Do not silently replace a framework version while an assessment is in progress.

Respect copyright and licensing. Store only requirement text NIKO is permitted to reproduce; distinguish source text from NIKO interpretations and assessment questions.

## 7. Non-functional requirements

- Strong tenant and engagement isolation.
- Server-enforced permissions; hiding UI controls is not authorisation.
- Private object storage with short-lived authorised access.
- Append-only or otherwise tamper-evident audit history.
- No destructive overwrite of historical evidence, report releases or assessment conclusions.
- Responsive field-first experience for Android phones and desktop browsers.
- Reliable search across document metadata and, later, extracted text.
- Backups and tested restore procedures before commercial use.
- Provider integrations abstracted enough to support migration.

## 8. Out of scope for MVP

- Automated certification or compliance declarations.
- AI-generated final findings without consultant approval.
- ERP, payroll and HR functionality.
- Regulatory submissions.
- Native mobile applications.
- Full offline assessment mode.
- AI-assisted document retrieval and report drafting.
- Telegram integration before core module completion.

## 9. MVP acceptance checks

- Create and maintain a client, its contacts and sites.
- Create an engagement, assign a team and define scope.
- Configure applicable framework editions and assessment guidance.
- Complete an assessment from a mobile browser.
- Upload a photograph or document and link it to multiple requirements.
- Save a private observation and verify client users cannot access it.
- Approve and release a finding and verify the client can see it.
- Assign a corrective action, submit a client update and verify it as NIKO.
- Generate a report from approved records and preserve its released version.
- Confirm audit history identifies actor and timestamp for key events.
- Verify cross-workspace access is denied.

## 10. Pilot success

The pilot should demonstrate that consultants can manage the consulting lifecycle with less fragmented record keeping, that client visibility is correctly controlled, and that every released finding and action can be traced to its source evidence and requirement. Define measurable time and adoption targets with the pilot team before evaluating success.
