# Telegram Client Communication — NIKO CMS

**Delivery priority:** Final phase — intentionally deferred until core consulting modules are complete.

## Decision

NIKO CONSULT has approved Telegram for both automated client notifications and client messaging. Approval of the direction is not approval to build it ahead of the core product.

Telegram is a channel connected to NIKO CMS. It is not the system of record.

## Dependency and sequencing rule

Do not implement the bot, notification delivery, client inbox or Telegram webhooks until the following are complete and security-reviewed:
1. Clients & CRM
2. Engagements
3. Standards Library
4. Assessments & Audits
5. Documents & Evidence
6. Findings & Corrective Actions
7. Reports & Analytics
8. Workspace/engagement authorisation, audit history and cross-tenant security tests

The CMS must already have reliable client contacts, engagement ownership, approved records, action workflows and permission checks before Telegram can safely surface information from it.

## Goals

- Notify client representatives about engagement milestones, requests, meetings, due dates and approved report availability.
- Allow clients to communicate with their assigned NIKO consultants through a Telegram bot.
- Associate each linked Telegram identity and relevant conversation with a verified client contact and, where applicable, a consulting engagement.
- Preserve an auditable communication history inside NIKO CMS.

## Initial delivery phases (when the final phase begins)

### Phase 1 — Bot setup and account linking

- Create a dedicated Telegram bot using BotFather.
- Store the bot token only in deployment secrets; never commit it.
- Generate a one-time, expiring connection token inside an authenticated NIKO CMS client-contact profile.
- The contact opens the bot using a deep link and explicitly starts the bot.
- Verify the one-time token server-side, then bind Telegram chat ID to the intended client contact.
- Support unlinking, re-linking and revoking access.
- Do not trust Telegram usernames as identity proof.

A Telegram bot cannot initiate a private conversation with a user who has not first started it. The client must opt in by opening the bot and pressing Start.

### Phase 2 — Notifications

- Engagement invitation and onboarding.
- Evidence and information requests.
- Upcoming meetings and deadlines.
- Corrective-action assignments and reminders.
- Approved report and deliverable availability.
- Notification preferences, quiet hours and delivery status.

Messages should contain minimal sensitive information. Link clients back to authenticated NIKO CMS pages for documents, evidence, approvals and detailed records.

### Phase 3 — Client messaging

- Support inbound messages from linked contacts.
- Provide a consultant inbox in NIKO CMS.
- Associate messages with the client and optionally an engagement.
- Allow authorised consultants to reply through the bot.
- Record Telegram message ID, chat ID, direction, sender/contact, timestamp, delivery state and engagement association.
- Support attachments only after malware scanning, size/type validation and secure storage controls are implemented.
- Provide a human handoff and clear bot disclosure.

## Data and security requirements

Proposed records:
- `client_communication_channels`: channel type, client contact, external chat identifier, link status, linked timestamp and revoked timestamp.
- `communication_link_tokens`: hashed one-time token, intended contact, expiry and consumed timestamp.
- `communication_conversations`: client, optional engagement, channel, status and assigned consultant.
- `communication_messages`: conversation, external message ID, direction, sender, text or secure attachment reference, timestamps and delivery status.
- `communication_notification_preferences`: contact, event type, enabled flag and quiet-hours configuration.

Every query and write must be scoped to the active workspace and authorised client/engagement. Do not expose internal consultant notes or draft findings to client contacts through Telegram.

## Privacy and governance

- Obtain explicit opt-in before linking Telegram.
- Explain what messages and metadata are stored.
- Allow a contact to unlink Telegram and request applicable data handling actions.
- Define retention and deletion rules before production.
- Keep confidential reports, evidence, contracts and formal approvals in NIKO CMS.
- Treat Telegram content as untrusted input; validate attachments and links.
- Log bot actions and consultant replies for auditability.
- Never put bot tokens, private keys or connection secrets in source control.

## Acceptance criteria

1. A verified client contact can link a Telegram account using a single-use expiring token.
2. An unlinked Telegram account cannot access client or engagement data.
3. The bot can send a test notification after the contact has started it.
4. An inbound message is recorded against the correct client contact.
5. An authorised consultant can reply from the CMS and the reply is auditable.
6. Client users cannot see internal-only notes or other clients' communications.
7. Revoking a link stops future client-specific messaging.
8. Failed delivery is visible and can be retried safely without duplicate notifications.

## Not in the first release

- Personal Telegram account/session integration.
- Unrestricted group chat ingestion.
- AI auto-replies without consultant review.
- Sending sensitive evidence or confidential reports as Telegram attachments.
