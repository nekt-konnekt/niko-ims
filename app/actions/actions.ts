"use server";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
const EDIT=new Set(["owner","admin","lead_consultant","consultant"]);
const REVIEW=new Set(["owner","admin","lead_consultant","reviewer"]);
const clean=(v:FormDataEntryValue|null)=>typeof v==="string"?v.trim():"";
async function access(roles:Set<string>=EDIT){if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)redirect("/dashboard");const ws=await getCurrentWorkspace();if(!ws)redirect("/dashboard");if(ws.kind!=="internal"||!roles.has(ws.role))throw new Error("You are not authorised to perform this action.");return ws;}
async function actor(sql:ReturnType<typeof getDb>){const s=await auth();if(!s.userId)return null;const rows=await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1",[s.userId]);return rows[0]?.id??null;}
export async function createCorrectiveAction(formData:FormData){
 const ws=await access();const findingId=clean(formData.get("finding_id")),title=clean(formData.get("title")),description=clean(formData.get("description")),due=clean(formData.get("due_date"));
 if(!/^[0-9a-f-]{36}$/i.test(findingId)||title.length<3||title.length>180||description.length>3000|| (due&&!/^\\d{4}-\\d{2}-\\d{2}$/.test(due)))throw new Error("Check the corrective action details.");
 const sql=getDb(),user=await actor(sql);
 const rows=await sql.query("INSERT INTO corrective_actions (workspace_id,engagement_id,finding_id,title,description,due_date,owner_id,status,visibility) SELECT f.workspace_id,f.engagement_id,f.id,$3,$4,$5,$6,'open','internal_draft' FROM findings f WHERE f.workspace_id=$1 AND f.id=$2 AND f.status IN ('approved','action_required') RETURNING id",[ws.workspaceId,findingId,title,description||null,due||null,user]);
 if(!rows.length)throw new Error("Only an approved finding can receive a corrective action.");
 const id=rows[0].id as string;
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) SELECT workspace_id,engagement_id,$3,'corrective_action_created','corrective_action',$2,jsonb_build_object('finding_id',$4::uuid) FROM corrective_actions WHERE workspace_id=$1 AND id=$2",[ws.workspaceId,id,user,findingId]);
 redirect("/actions/"+id);
}
export async function saveCorrectiveActionPlan(formData:FormData){
 const ws=await access();const id=clean(formData.get("action_id")),owner=clean(formData.get("owner_id")),due=clean(formData.get("due_date"));
 const correction=clean(formData.get("correction")),rootCause=clean(formData.get("root_cause_analysis")),plan=clean(formData.get("corrective_action_plan")),criteria=clean(formData.get("effectiveness_criteria")),evidence=clean(formData.get("effectiveness_evidence"));
 if(!/^[0-9a-f-]{36}$/i.test(id)|| (owner&&!/^[0-9a-f-]{36}$/i.test(owner)) || (due&&!/^\\d{4}-\\d{2}-\\d{2}$/.test(due)) || [correction,rootCause,plan,criteria,evidence].some(v=>v.length>5000))throw new Error("Check the corrective-action plan fields.");
 const sql=getDb(),user=await actor(sql);
 const rows=await sql.query("UPDATE corrective_actions ca SET correction=$3,root_cause_analysis=$4,corrective_action_plan=$5,effectiveness_criteria=$6,effectiveness_evidence=$7,owner_id=$8::uuid,due_date=$9::date,updated_at=now() WHERE ca.workspace_id=$1 AND ca.id=$2 AND ca.status IN ('open','in_progress','reopened') AND ($8::uuid IS NULL OR EXISTS (SELECT 1 FROM workspace_members wm WHERE wm.workspace_id=$1 AND wm.user_id=$8::uuid AND wm.role::text IN ('owner','admin','lead_consultant','consultant','reviewer','action_owner'))) RETURNING ca.id,ca.engagement_id",[ws.workspaceId,id,correction||null,rootCause||null,plan||null,criteria||null,evidence||null,owner||null,due||null]);
 if(!rows.length)throw new Error("The action could not be updated. Confirm the owner is a member of this workspace and the action is still active.");
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'corrective_action_plan_updated','corrective_action',$4,jsonb_build_object('owner_id',$5::text,'due_date',$6::text))",[ws.workspaceId,rows[0].engagement_id,user,id,owner||null,due||null]);
 redirect("/actions/"+id);
}
export async function addActionUpdate(formData:FormData){
 const ws=await access();const id=clean(formData.get("action_id")),body=clean(formData.get("update_text"));
 if(!/^[0-9a-f-]{36}$/i.test(id)||body.length<5||body.length>3000)throw new Error("Enter a progress update between 5 and 3,000 characters.");
 const sql=getDb(),user=await actor(sql);
 const rows=await sql.query("INSERT INTO action_updates (workspace_id,action_id,update_text,created_by) SELECT workspace_id,id,$3,$4 FROM corrective_actions WHERE workspace_id=$1 AND id=$2 AND status IN ('open','in_progress','reopened') RETURNING id",[ws.workspaceId,id,body,user]);
 if(!rows.length)throw new Error("This action is not open for progress updates.");
 await sql.query("UPDATE corrective_actions SET status='in_progress',updated_at=now() WHERE workspace_id=$1 AND id=$2 AND status IN ('open','reopened')",[ws.workspaceId,id]);
 await sql.query("INSERT INTO audit_logs (workspace_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,'corrective_action_updated','corrective_action',$3,jsonb_build_object('update_id',$4::uuid))",[ws.workspaceId,user,id,rows[0].id]);
 redirect("/actions/"+id);
}
export async function submitActionForVerification(formData:FormData){
 const ws=await access();const id=clean(formData.get("action_id"));const sql=getDb(),user=await actor(sql);
 const rows=await sql.query("UPDATE corrective_actions SET status='submitted_for_verification',updated_at=now() WHERE workspace_id=$1 AND id=$2 AND status IN ('open','in_progress','reopened') AND NULLIF(trim(correction),'') IS NOT NULL AND NULLIF(trim(root_cause_analysis),'') IS NOT NULL AND NULLIF(trim(corrective_action_plan),'') IS NOT NULL AND NULLIF(trim(effectiveness_criteria),'') IS NOT NULL AND NULLIF(trim(effectiveness_evidence),'') IS NOT NULL RETURNING id,engagement_id",[ws.workspaceId,id]);
 if(!rows.length)throw new Error("Complete the correction, root-cause analysis, corrective-action plan, effectiveness criteria and effectiveness evidence before submitting.");
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,$3,'corrective_action_submitted','corrective_action',$4)",[ws.workspaceId,rows[0].engagement_id,user,id]);
 redirect("/actions/"+id);
}
export async function verifyCorrectiveAction(formData:FormData){
 const ws=await access(REVIEW);const id=clean(formData.get("action_id")),decision=clean(formData.get("decision")),notes=clean(formData.get("verification_notes"));
 if(!["verified","rejected","more_information_required"].includes(decision)||notes.length<3||notes.length>3000)throw new Error("Provide a valid verification decision and notes.");
 const sql=getDb(),user=await actor(sql);
 const rows=await sql.query("UPDATE corrective_actions SET status=CASE WHEN $3='verified' THEN 'verified'::action_status ELSE 'reopened'::action_status END,updated_at=now() WHERE workspace_id=$1 AND id=$2 AND status='submitted_for_verification' RETURNING id,engagement_id",[ws.workspaceId,id,decision]);
 if(!rows.length)throw new Error("This action is not awaiting verification.");
 await sql.query("INSERT INTO action_verifications (workspace_id,action_id,decision,verification_notes,verified_by) VALUES ($1,$2,$3,$4,$5)",[ws.workspaceId,id,decision,notes,user]);
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'corrective_action_verified','corrective_action',$4,jsonb_build_object('decision',$5::text))",[ws.workspaceId,rows[0].engagement_id,user,id,decision]);
 redirect("/actions/"+id);
}
export async function reopenCorrectiveAction(formData:FormData){
 const ws=await access(REVIEW);const id=clean(formData.get("action_id")),sql=getDb(),user=await actor(sql);
 const rows=await sql.query("UPDATE corrective_actions SET status='reopened',updated_at=now() WHERE workspace_id=$1 AND id=$2 AND status IN ('verified','cancelled') RETURNING id,engagement_id",[ws.workspaceId,id]);
 if(!rows.length)throw new Error("This action cannot be reopened.");
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id) VALUES ($1,$2,$3,'corrective_action_reopened','corrective_action',$4)",[ws.workspaceId,rows[0].engagement_id,user,id]);
 redirect("/actions/"+id);
}
