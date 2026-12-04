"use server";

import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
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
  if(!/^[0-9a-f-]{36}$/i.test(frameworkId)) throw new Error("Select a valid framework.");
  if(versionLabel.length<2||versionLabel.length>100) throw new Error("Enter a valid edition or version label.");
  if(sourceReference && sourceReference.length>500) throw new Error("Source reference is too long.");
  const sql=getDb();
  const result=await sql.query("INSERT INTO framework_versions (framework_id,version_label,source_reference,is_active) VALUES ($1,$2,$3,false) ON CONFLICT (framework_id,version_label) DO NOTHING RETURNING id",[frameworkId,versionLabel,sourceReference]);
  if(!result.length) throw new Error("That version label already exists for this framework.");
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
  await sql.query("INSERT INTO requirements (framework_version_id,reference_code,title,guidance_text) VALUES ($1,$2,$3,$4)",[versionId,reference,title,guidance]);
  redirect("/standards");
}
