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
