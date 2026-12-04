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
