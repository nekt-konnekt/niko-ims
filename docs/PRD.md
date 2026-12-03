# NIKO IMS — Product Requirements

**Status:** Initial product baseline  
**Audience:** NIKO CONSULT product, design and engineering  
**Release target:** MVP for controlled pilot

## 1. Problem

Management-system assessment work is spread across checklists, documents, photographs, notes, spreadsheets and reports. This makes it difficult to maintain a reliable relationship between a requirement, the evidence reviewed, the assessment conclusion and the corrective action that follows.

NIKO IMS will provide one structured workflow for consultants and client teams, with explicit controls over what remains internal and what is shared.

## 2. Product outcome

A consultant can scope an engagement, assess requirements at one or more sites, capture evidence and observations, review and release findings, track corrective actions through verification, and produce a report whose conclusions can be traced to approved records.

## 3. Users

### NIKO CONSULT
- Super Administrator
- NIKO Administrator
- Lead Consultant
- Consultant
- Technical Reviewer
- Document Controller

### Client organisation
- Client Administrator
- QHSE Manager
- Department Manager
- Action Owner
- Document Contributor
- Management Viewer

Roles must be scoped to workspace and, where appropriate, engagement membership. Avoid relying on one global role per user.

## 4. Visibility model

Two distinct information spaces are required:

**NIKO Internal:** private consultant notes, preliminary observations, draft conclusions, internal recommendations and working documents.

**Client Approved:** records explicitly reviewed and released for client access, including approved findings, released evidence, agreed corrective actions, progress updates and published reports.

Private information must never become client-visible by default. Release actions must record who released the record, when, its version or snapshot, and any later revocation. Client users may respond to findings and update assigned actions but cannot edit the original NIKO technical conclusion.

## 5. MVP functional requirements

1. Create and manage client organisations, sites, departments and engagements.
2. Configure framework libraries and immutable, versioned framework editions.
3. Scope frameworks and requirements to an engagement and site.
4. Create assessments and record responses to assessment questions.
5. Capture field observations with location/context, notes and attachments.
6. Upload evidence and link one evidence record to multiple questions, requirements or findings.
7. Keep preliminary observations distinct from formally classified findings.
8. Allow a technical reviewer to approve, return or reject proposed findings.
9. Release approved findings to the client workspace explicitly.
10. Create corrective actions with owner, due date, status and update history.
11. Verify completion with reviewer attribution and supporting evidence.
12. Generate reports from approved and released records, with lead-consultant review.
13. Maintain attributable audit history for important changes and release events.
14. Enforce workspace, engagement and record-level access rules.

## 6. Important workflows

### Assessment
Create engagement → select applicable framework versions → define sites and scope → assign consultants → complete assessment questions → attach evidence → submit for review.

### Observation and finding
Capture private observation → link relevant requirements and evidence → technical review → classify as finding or other outcome → approve → explicitly release to client.

### Corrective action
Assign action → client owner submits updates/evidence → NIKO reviewer verifies → close or return for further work. Preserve all updates and verification decisions.

### Reporting
Build draft from approved assessment data → lead consultant reviews → approve and release report → preserve the released report version.

## 7. Framework scope

Initial framework families:
- ISO 9001
- ISO 14001
- ISO 45001
- WIMS
- ISCC
- RSPO

Do not treat ISCC or RSPO as one universal checklist. Configure the applicable scheme, standard, scope and edition for each engagement. Load WIMS requirements only from authorised Wilmar materials. Confirm applicable ISO editions for each engagement. Do not silently replace a framework version while an assessment is in progress.

Respect copyright and licensing. Store only requirement text NIKO is permitted to reproduce; distinguish source text from NIKO interpretations and assessment questions.

## 8. Non-functional requirements

- Strong tenant and engagement isolation.
- Server-enforced permissions; never rely on hiding UI controls alone.
- Private object storage with short-lived authorised access.
- Append-only or otherwise tamper-evident audit history.
- No destructive overwrite of historical evidence, report releases or assessment conclusions.
- Responsive field-first experience for Android phones and desktop browsers.
- Reliable search across document metadata and, later, extracted text.
- Backups and tested restore procedures before commercial use.
- Provider integrations abstracted enough to support migration.

## 9. Out of scope for MVP

- Automated certification or compliance declarations.
- AI-generated final findings without consultant approval.
- ERP, payroll and HR functionality.
- Regulatory submissions.
- Native mobile applications.
- Full offline assessment mode.
- AI-assisted document retrieval and report drafting.

## 10. MVP acceptance checks

- Create a Wilmar engagement and add Biase Plantation, Eyop Plantation and Calaro Mill.
- Configure applicable framework versions and assessment questions.
- Complete an assessment from a mobile browser.
- Upload a photograph or document and link it to multiple requirements.
- Save a private observation and verify that client users cannot access it.
- Approve and release a finding and verify that the client can see it.
- Assign a corrective action, submit a client update and verify it as NIKO.
- Generate a report from approved records and preserve its released version.
- Confirm the audit history identifies the actor and timestamp for key events.

## 11. Pilot success criteria

The pilot should demonstrate that consultants can complete an end-to-end assessment with less fragmented record keeping, that client visibility is correctly controlled, and that every released finding and action can be traced to its source evidence and requirement. Define measurable time and adoption targets with the pilot team before evaluating success.