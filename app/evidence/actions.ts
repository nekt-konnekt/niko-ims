"use server";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const EDIT_ROLES = new Set(["owner","admin","lead_consultant","consultant"]);
const clean=(v:FormDataEntryValue|null)=>typeof v==="string"?v.trim():"";
export async function updateEvidenceDescription(formData:FormData) {
  const session=await auth();
  if(!session.userId) redirect("/sign-in");
  const workspace=await getCurrentWorkspace();
  if(!workspace||workspace.kind!=="internal"||!EDIT_ROLES.has(workspace.role)) throw new Error("You are not authorised to edit evidence.");
  const id=clean(formData.get("evidence_id")),description=clean(formData.get("description"));
  if(!/^[0-9a-f-]{36}$/i.test(id)||description.length>4000) throw new Error("Invalid evidence update.");
  const sql=getDb();
  const result=await sql.query("UPDATE evidence SET description=$3,updated_at=now() WHERE workspace_id=$1 AND id=$2 AND visibility<>'revoked' RETURNING id",[workspace.workspaceId,id,description||null]);
  if(!result.length) throw new Error("Evidence not found.");
  redirect("/evidence/"+id);
}

const REVIEW_ROLES = new Set(["owner","admin","lead_consultant","reviewer"]);
export async function approveEvidenceForRelease(formData:FormData) {
  const session=await auth();
  if(!session.userId) redirect("/sign-in");
  const workspace=await getCurrentWorkspace();
  if(!workspace||workspace.kind!=="internal"||!REVIEW_ROLES.has(workspace.role)) throw new Error("Only an authorised reviewer can approve evidence for client release.");
  const id=clean(formData.get("evidence_id"));
  if(!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Select a valid evidence record.");
  const sql=getDb();
  const users=await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1",[session.userId]);
  const actor=users[0]?.id??null;
  const rows=await sql.query("UPDATE evidence SET visibility='approved_for_release',updated_at=now() WHERE workspace_id=$1 AND id=$2 AND visibility IN ('internal_draft','internal_review') RETURNING id,engagement_id",[workspace.workspaceId,id]);
  if(!rows.length) throw new Error("Evidence is not available for approval. It may already be approved or revoked.");
  await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'evidence_approved_for_release','evidence',$4,$5::jsonb)",[workspace.workspaceId,rows[0].engagement_id,actor,id,JSON.stringify({visibility:"approved_for_release"})]);
  redirect("/evidence/"+id);
}
