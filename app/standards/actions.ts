"use server";

import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { auth } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";

async function requireLibraryEditor() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace=await getCurrentWorkspace();
  if(!workspace) redirect("/dashboard");
  if(workspace.kind!=="internal" || !["owner","admin","consultant","lead_consultant"].includes(workspace.role)) {
    throw new Error("Only authorised NIKO CONSULT users can manage the standards library.");
  }
  return workspace;
}
const value=(v:FormDataEntryValue|null)=>typeof v==="string"?v.trim():"";

export async function createFrameworkVersion(formData:FormData) {
  await requireLibraryEditor();
  const frameworkId=value(formData.get("framework_id"));
  const versionLabel=value(formData.get("version_label"));
  const sourceReference=value(formData.get("source_reference"))||null;
  const licenceBasis=value(formData.get("licence_basis"));
  const applicabilityNotes=value(formData.get("applicability_notes"));
  if(!/^[0-9a-f-]{36}$/i.test(frameworkId)) throw new Error("Select a valid framework.");
  if(versionLabel.length<2||versionLabel.length>100) throw new Error("Enter a valid edition or version label.");
  if(!sourceReference || sourceReference.length>500) throw new Error("A source reference of 500 characters or fewer is required.");
  if(licenceBasis.length<3 || licenceBasis.length>1000) throw new Error("Document the licence or permission basis (maximum 1,000 characters).");
  if(applicabilityNotes.length<3 || applicabilityNotes.length>2000) throw new Error("Document edition applicability (maximum 2,000 characters).");
  const sql=getDb();
  const result=await sql.query("INSERT INTO framework_versions (framework_id,version_label,source_reference,licence_basis,applicability_notes,is_active) VALUES ($1,$2,$3,$4,$5,false) ON CONFLICT (framework_id,version_label) DO NOTHING RETURNING id",[frameworkId,versionLabel,sourceReference,licenceBasis,applicabilityNotes]);
  if(!result.length) throw new Error("That version label already exists for this framework.");
  await recordVersionAudit(sql, result[0].id, "created");
  redirect("/standards");
}

export async function createAssessmentCriterion(formData:FormData) {
  await requireLibraryEditor();
  const versionId=value(formData.get("framework_version_id"));
  const reference=value(formData.get("reference_code"));
  const title=value(formData.get("title"));
  const guidance=value(formData.get("guidance_text"))||null;
  if(!/^[0-9a-f-]{36}$/i.test(versionId)) throw new Error("Select a valid framework version.");
  if(reference.length<1||reference.length>80||title.length<3||title.length>240) throw new Error("Enter a valid reference and criterion title.");
  if(guidance && guidance.length>5000) throw new Error("NIKO guidance must be under 5,000 characters.");
  const sql=getDb();
  const versions=await sql.query("SELECT id FROM framework_versions WHERE id=$1 LIMIT 1",[versionId]);
  if(!versions.length) throw new Error("Framework version not found.");
  const requirement=await sql.query("INSERT INTO requirements (framework_version_id,reference_code,title,guidance_text) VALUES ($1,$2,$3,$4) RETURNING id",[versionId,reference,title,guidance]);
  await sql.query("INSERT INTO assessment_questions (requirement_id,question_text,guidance_text) VALUES ($1,$2,$3)",[requirement[0].id,title,guidance]);
  redirect("/standards");
}


async function recordVersionAudit(sql: ReturnType<typeof getDb>, versionId: string, action: string, details: Record<string, string> = {}) {
  const session = await auth();
  const users = session.userId
    ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id = $1 LIMIT 1", [session.userId])
    : [];
  await sql.query(
    "INSERT INTO framework_version_audit (framework_version_id, actor_user_id, action, details) VALUES ($1, $2, $3, $4::jsonb)",
    [versionId, users[0]?.id ?? null, action, JSON.stringify(details)]
  );
}

export async function submitFrameworkVersionForReview(formData: FormData) {
  await requireLibraryEditor();
  const id = value(formData.get("framework_version_id"));
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Select a valid edition.");
  const sql = getDb();
  const updated = await sql.query(
    "UPDATE framework_versions SET governance_status='pending_review' WHERE id=$1 AND governance_status='draft' AND is_active=false RETURNING id",
    [id]
  );
  if (!updated.length) throw new Error("Only an inactive draft edition can be submitted for review.");
  await recordVersionAudit(sql, id, "submitted_for_review");
  redirect("/standards");
}

export async function approveAndActivateFrameworkVersion(formData: FormData) {
  const workspace = await requireLibraryEditor();
  if (!["owner", "admin", "lead_consultant"].includes(workspace.role)) {
    throw new Error("Only an owner, administrator or lead consultant can approve a framework edition.");
  }
  const id = value(formData.get("framework_version_id"));
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Select a valid edition.");
  const sql = getDb();
  const versions = await sql.query(
    "SELECT id, framework_id FROM framework_versions WHERE id=$1 AND governance_status='pending_review' AND is_active=false AND source_reference IS NOT NULL AND licence_basis IS NOT NULL AND applicability_notes IS NOT NULL",
    [id]
  );
  if (!versions.length) throw new Error("Edition needs a source reference, documented licence basis and applicability notes before approval.");
  const version = versions[0] as { id: string; framework_id: string };
  await sql.query("UPDATE framework_versions SET is_active=false WHERE framework_id=$1", [version.framework_id]);
  await sql.query(
    "UPDATE framework_versions SET is_active=true, governance_status='approved', reviewed_at=now(), activated_at=now(), reviewed_by=(SELECT id FROM app_users WHERE clerk_user_id=$2) WHERE id=$1",
    [id, (await auth()).userId]
  );
  await recordVersionAudit(sql, id, "approved_and_activated", { framework_id: version.framework_id });
  redirect("/standards");
}

export async function retireFrameworkVersion(formData: FormData) {
  const workspace = await requireLibraryEditor();
  if (!["owner", "admin", "lead_consultant"].includes(workspace.role)) {
    throw new Error("Only an owner, administrator or lead consultant can retire a framework edition.");
  }
  const id = value(formData.get("framework_version_id"));
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Select a valid edition.");
  const sql = getDb();
  const updated = await sql.query(
    "UPDATE framework_versions SET is_active=false, governance_status='retired' WHERE id=$1 AND governance_status='approved' RETURNING id",
    [id]
  );
  if (!updated.length) throw new Error("Only an approved edition can be retired.");
  await recordVersionAudit(sql, id, "retired");
  redirect("/standards");
}
