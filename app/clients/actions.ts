"use server";

import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const EDIT_ROLES = new Set(["owner", "admin", "lead_consultant", "consultant"]);

async function requireEditor() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  if (!EDIT_ROLES.has(workspace.role)) throw new Error("You do not have permission to manage clients in this workspace.");
  return workspace;
}

function clean(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export async function createClient(formData: FormData) {
  const workspace = await requireEditor();
  const name = clean(formData.get("name"));
  if (name.length < 2 || name.length > 160) throw new Error("Client name must be between 2 and 160 characters.");
  const legalName = clean(formData.get("legal_name")) || null;
  const industry = clean(formData.get("industry")) || null;
  const countryCode = clean(formData.get("country_code")).toUpperCase() || null;
  if (countryCode && !/^[A-Z]{2}$/.test(countryCode)) throw new Error("Country code must be a two-letter ISO code.");

  const sql = getDb();
  await sql.query(
    "INSERT INTO clients (workspace_id, name, legal_name, industry, country_code) VALUES ($1, $2, $3, $4, $5)",
    [workspace.workspaceId, name, legalName, industry, countryCode]
  );
  redirect("/clients");
}

export async function createSite(formData: FormData) {
  const workspace = await requireEditor();
  const clientId = clean(formData.get("client_id"));
  const name = clean(formData.get("name"));
  if (!/^[0-9a-f-]{36}$/i.test(clientId)) throw new Error("Invalid client.");
  if (name.length < 2 || name.length > 160) throw new Error("Site name must be between 2 and 160 characters.");

  const siteCode = clean(formData.get("site_code")) || null;
  const address = clean(formData.get("address")) || null;
  const region = clean(formData.get("region")) || null;
  const sql = getDb();
  await sql.query(
    "INSERT INTO sites (workspace_id, client_id, name, site_code, address, region) SELECT $1, c.id, $3, $4, $5, $6 FROM clients c WHERE c.workspace_id = $1 AND c.id = $2",
    [workspace.workspaceId, clientId, name, siteCode, address, region]
  );
  redirect("/clients/" + clientId);
}


export async function createClientContact(formData: FormData) {
  const workspace = await requireEditor();
  const clientId = clean(formData.get("client_id"));
  const firstName = clean(formData.get("first_name"));
  const lastName = clean(formData.get("last_name")) || null;
  const jobTitle = clean(formData.get("job_title")) || null;
  const email = clean(formData.get("email")).toLowerCase() || null;
  const phone = clean(formData.get("phone")) || null;
  const isPrimary = formData.get("is_primary") === "on";

  if (!/^[0-9a-f-]{36}$/i.test(clientId)) throw new Error("Invalid client.");
  if (firstName.length < 1 || firstName.length > 100) throw new Error("First name is required and must be 100 characters or fewer.");
  if (lastName && lastName.length > 100) throw new Error("Last name must be 100 characters or fewer.");
  if (email && (email.length > 254 || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))) throw new Error("Enter a valid email address.");
  if (phone && phone.length > 40) throw new Error("Phone number must be 40 characters or fewer.");

  const sql = getDb();
  const inserted = await sql.query(
    "INSERT INTO client_contacts (workspace_id, client_id, first_name, last_name, job_title, email, phone, is_primary) " +
    "SELECT $1, c.id, $3, $4, $5, $6, $7, $8 FROM clients c WHERE c.workspace_id = $1 AND c.id = $2 RETURNING id",
    [workspace.workspaceId, clientId, firstName, lastName, jobTitle, email, phone, isPrimary]
  );
  if (!inserted.length) throw new Error("Client not found in the active workspace.");
  redirect("/clients/" + clientId);
}

export async function createClientActivity(formData: FormData) {
  const workspace = await requireEditor();
  const clientId = clean(formData.get("client_id"));
  const contactId = clean(formData.get("contact_id")) || null;
  const activityType = clean(formData.get("activity_type"));
  const subject = clean(formData.get("subject"));
  const details = clean(formData.get("details")) || null;
  const occurredAtInput = clean(formData.get("occurred_at"));
  const followUpInput = clean(formData.get("follow_up_at"));

  if (!/^[0-9a-f-]{36}$/i.test(clientId)) throw new Error("Invalid client.");
  if (contactId && !/^[0-9a-f-]{36}$/i.test(contactId)) throw new Error("Invalid contact.");
  const allowedTypes = new Set(["call", "email", "meeting", "site_visit", "note", "follow_up"]);
  if (!allowedTypes.has(activityType)) throw new Error("Select a valid activity type.");
  if (subject.length < 2 || subject.length > 180) throw new Error("Activity subject must be between 2 and 180 characters.");
  if (details && details.length > 4000) throw new Error("Activity details must be 4,000 characters or fewer.");

  const occurredAt = occurredAtInput ? new Date(occurredAtInput) : new Date();
  const followUpAt = followUpInput ? new Date(followUpInput) : null;
  if (Number.isNaN(occurredAt.getTime())) throw new Error("Invalid activity date.");
  if (followUpInput && (!followUpAt || Number.isNaN(followUpAt.getTime()) || followUpAt < occurredAt)) {
    throw new Error("Follow-up must be a valid date after the activity date.");
  }

  const sql = getDb();
  const inserted = await sql.query(
    "INSERT INTO client_activities (workspace_id, client_id, contact_id, activity_type, subject, details, occurred_at, follow_up_at) " +
    "SELECT $1, c.id, cc.id, $4::client_activity_type, $5, $6, $7, $8 " +
    "FROM clients c LEFT JOIN client_contacts cc ON cc.workspace_id = c.workspace_id AND cc.client_id = c.id AND cc.id = $3 " +
    "WHERE c.workspace_id = $1 AND c.id = $2 AND ($3::uuid IS NULL OR cc.id IS NOT NULL) RETURNING id",
    [workspace.workspaceId, clientId, contactId, activityType, subject, details, occurredAt.toISOString(), followUpAt?.toISOString() ?? null]
  );
  if (!inserted.length) throw new Error("Client or contact not found in the active workspace.");
  redirect("/clients/" + clientId);
}
