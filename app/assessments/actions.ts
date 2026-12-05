"use server";

import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const EDIT_ROLES = new Set(["owner","admin","lead_consultant","consultant"]);
const REVIEW_ROLES = new Set(["owner","admin","lead_consultant","reviewer"]);
const clean=(v:FormDataEntryValue|null)=>typeof v==="string"?v.trim():"";
async function requireInternal(roles:Set<string>=EDIT_ROLES){
 if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
 const workspace=await getCurrentWorkspace();
 if(!workspace) redirect("/dashboard");
 if(workspace.kind!=="internal"||!roles.has(workspace.role)) throw new Error("You are not authorised to perform this assessment action.");
 return workspace;
}
async function actorId(sql:ReturnType<typeof getDb>){
 const session=await auth();
 if(!session.userId) return null;
 const rows=await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1",[session.userId]);
 return rows[0]?.id??null;
}
export async function createAssessment(formData:FormData){
 const ws=await requireInternal();
 const engagementId=clean(formData.get("engagement_id"));
 const name=clean(formData.get("name"));
 const siteIds=[...new Set(formData.getAll("site_ids").filter((x):x is string=>typeof x==="string"))];
 if(!/^[0-9a-f-]{36}$/i.test(engagementId)) throw new Error("Select a valid engagement.");
 if(name.length<3||name.length>180) throw new Error("Assessment name must be between 3 and 180 characters.");
 if(siteIds.some(id=>!/^[0-9a-f-]{36}$/i.test(id))) throw new Error("Invalid site selection.");
 const sql=getDb();
 const engagements=await sql.query("SELECT id FROM engagements WHERE workspace_id=$1 AND id=$2 AND status IN ('draft','active')",[ws.workspaceId,engagementId]);
 if(!engagements.length) throw new Error("Engagement not found or not available for assessment.");
 if(siteIds.length){
  const valid=await sql.query("SELECT es.site_id FROM engagement_sites es WHERE es.workspace_id=$1 AND es.engagement_id=$2 AND es.site_id=ANY($3::uuid[])",[ws.workspaceId,engagementId,siteIds]);
  if(valid.length!==siteIds.length) throw new Error("Every assessment site must be included in the engagement scope.");
 }
 const user=await actorId(sql);
 const created=await sql.query("INSERT INTO assessments (workspace_id,engagement_id,name,status,lead_assessor_id) VALUES ($1,$2,$3,'draft',$4) RETURNING id",[ws.workspaceId,engagementId,name,user]);
 const id=created[0]?.id as string;
 if(siteIds.length) await sql.query("INSERT INTO assessment_sites (workspace_id,assessment_id,site_id) SELECT $1,$2,s.id FROM sites s WHERE s.workspace_id=$1 AND s.id=ANY($3::uuid[])",[ws.workspaceId,id,siteIds]);
 const qs=await sql.query(
  "INSERT INTO assessment_responses (workspace_id,assessment_id,question_id,status,visibility) "+
  "SELECT $1,$2,q.id,'not_assessed','internal_draft' FROM engagement_frameworks ef "+
  "JOIN framework_versions fv ON fv.id=ef.framework_version_id "+
  "JOIN requirements r ON r.framework_version_id=fv.id "+
  "JOIN assessment_questions q ON q.requirement_id=r.id AND q.is_active=true "+
  "WHERE ef.workspace_id=$1 AND ef.engagement_id=$3 AND fv.is_active=true "+
  "ON CONFLICT (assessment_id,question_id) DO NOTHING RETURNING id",
  [ws.workspaceId,id,engagementId]
 );
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'assessment_created','assessment',$4,$5::jsonb)",[ws.workspaceId,engagementId,user,id,JSON.stringify({question_count:qs.length,site_count:siteIds.length})]);
 redirect("/assessments/"+id);
}
export async function saveAssessmentResponse(formData:FormData){
 const ws=await requireInternal();
 const assessmentId=clean(formData.get("assessment_id")),responseId=clean(formData.get("response_id"));
 const status=clean(formData.get("status")),responseText=clean(formData.get("response_text")),notes=clean(formData.get("assessor_notes"));
 const allowed=["not_assessed","conforming","partially_conforming","nonconforming","not_applicable","opportunity"];
 if(!/^[0-9a-f-]{36}$/i.test(assessmentId)||!/^[0-9a-f-]{36}$/i.test(responseId)||!allowed.includes(status)) throw new Error("Invalid assessment response.");
 if(responseText.length>5000||notes.length>5000) throw new Error("Response text is too long.");
 const sql=getDb();
 const updated=await sql.query("UPDATE assessment_responses ar SET status=$1,response_text=$2,assessor_notes=$3,assessed_by=$4,assessed_at=now(),updated_at=now(),visibility='internal_draft' FROM assessments a WHERE ar.workspace_id=$5 AND ar.id=$6 AND ar.assessment_id=$7 AND a.workspace_id=ar.workspace_id AND a.id=ar.assessment_id AND a.status IN ('draft','in_progress') RETURNING ar.id",[status,responseText||null,notes||null,await actorId(sql),ws.workspaceId,responseId,assessmentId]);
 if(!updated.length) throw new Error("Response not found or assessment is not editable.");
 await sql.query("UPDATE assessments SET status='in_progress',started_at=COALESCE(started_at,now()),updated_at=now() WHERE workspace_id=$1 AND id=$2",[ws.workspaceId,assessmentId]);
 redirect("/assessments/"+assessmentId);
}
export async function submitAssessmentForReview(formData:FormData){
 const ws=await requireInternal();
 const id=clean(formData.get("assessment_id"));
 const sql=getDb();
 const rows=await sql.query("SELECT count(*)::int AS total,count(*) FILTER (WHERE status='not_assessed')::int AS remaining FROM assessment_responses WHERE workspace_id=$1 AND assessment_id=$2",[ws.workspaceId,id]);
 if(!rows.length||Number(rows[0].total)===0||Number(rows[0].remaining)>0) throw new Error("Complete every assessment question before submitting for review.");
 await sql.query("UPDATE assessments SET status='in_review',updated_at=now(),updated_by=$3 WHERE workspace_id=$1 AND id=$2 AND status IN ('draft','in_progress')",[ws.workspaceId,id,await actorId(sql)]);
 await sql.query("INSERT INTO assessment_review_events (workspace_id,assessment_id,actor_user_id,event_type) VALUES ($1,$2,$3,'submitted_for_review')",[ws.workspaceId,id,await actorId(sql)]);
 redirect("/assessments/"+id);
}
export async function returnAssessmentForChanges(formData:FormData){
 const ws=await requireInternal(REVIEW_ROLES),id=clean(formData.get("assessment_id")),notes=clean(formData.get("review_notes"));
 if(notes.length<3||notes.length>3000) throw new Error("Provide review feedback between 3 and 3,000 characters.");
 const sql=getDb(),actor=await actorId(sql);
 const result=await sql.query("UPDATE assessments SET status='in_progress',review_notes=$3,updated_at=now(),updated_by=$4 WHERE workspace_id=$1 AND id=$2 AND status='in_review' RETURNING id",[ws.workspaceId,id,notes,actor]);
 if(!result.length) throw new Error("Assessment is not awaiting review.");
 await sql.query("INSERT INTO assessment_review_events (workspace_id,assessment_id,actor_user_id,event_type,notes) VALUES ($1,$2,$3,'returned_for_changes',$4)",[ws.workspaceId,id,actor,notes]);
 redirect("/assessments/"+id);
}
export async function approveAssessment(formData:FormData){
 const ws=await requireInternal(REVIEW_ROLES),id=clean(formData.get("assessment_id"));
 const sql=getDb(),actor=await actorId(sql);
 const result=await sql.query("UPDATE assessments SET status='completed',completed_at=now(),updated_at=now(),updated_by=$3 WHERE workspace_id=$1 AND id=$2 AND status='in_review' RETURNING id",[ws.workspaceId,id,actor]);
 if(!result.length) throw new Error("Only an assessment awaiting review can be approved.");
 await sql.query("UPDATE assessment_responses SET visibility='approved_for_release',updated_at=now() WHERE workspace_id=$1 AND assessment_id=$2",[ws.workspaceId,id]);
 await sql.query("INSERT INTO audit_logs (workspace_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,'assessment_approved','assessment',$3,$4::jsonb)",[ws.workspaceId,actor,id,JSON.stringify({released_response_visibility:'approved_for_release'})]);
 await sql.query("INSERT INTO assessment_review_events (workspace_id,assessment_id,actor_user_id,event_type) VALUES ($1,$2,$3,'approved')",[ws.workspaceId,id,actor]);
 redirect("/assessments/"+id);
}

export async function createFindingFromAssessmentResponse(formData:FormData){
 const ws=await requireInternal();
 const assessmentId=clean(formData.get("assessment_id"));
 const responseId=clean(formData.get("response_id"));
 const title=clean(formData.get("title"));
 const description=clean(formData.get("description"));
 const recommendation=clean(formData.get("recommendation"));
 const classification=clean(formData.get("classification"));
 const allowed=["nonconformity","observation","opportunity_for_improvement"];
 if(!/^[0-9a-f-]{36}$/i.test(assessmentId)||!/^[0-9a-f-]{36}$/i.test(responseId)) throw new Error("Select a valid assessment response.");
 if(title.length<3||title.length>180||description.length<10||description.length>5000||recommendation.length>5000) throw new Error("Complete the finding title, description and recommendation within the allowed lengths.");
 if(!allowed.includes(classification)) throw new Error("Select a valid finding classification.");
 const sql=getDb(),actor=await actorId(sql);
 const created=await sql.query(
  "WITH target AS ("+
   " SELECT a.workspace_id,a.id AS assessment_id,a.engagement_id,ar.id AS response_id,r.id AS requirement_id "+
   " FROM assessments a JOIN assessment_responses ar ON ar.workspace_id=a.workspace_id AND ar.assessment_id=a.id "+
   " JOIN assessment_questions q ON q.id=ar.question_id JOIN requirements r ON r.id=q.requirement_id "+
   " WHERE a.workspace_id=$1 AND a.id=$2 AND ar.id=$3 AND a.status IN ('draft','in_progress')"+
  "), new_observation AS ("+
   " INSERT INTO observations (workspace_id,engagement_id,title,description,visibility,observed_by) "+
   " SELECT workspace_id,engagement_id,$4,$5,'internal_draft',$8 FROM target RETURNING id,workspace_id,engagement_id"+
  "), new_finding AS ("+
   " INSERT INTO findings (workspace_id,engagement_id,observation_id,title,description,recommendation,classification,status,visibility) "+
   " SELECT n.workspace_id,n.engagement_id,n.id,$4,$5,$6,$7,'draft','internal_draft' FROM new_observation n RETURNING id,workspace_id,engagement_id,observation_id"+
  "), requirement_link AS ("+
   " INSERT INTO finding_requirements (workspace_id,finding_id,requirement_id) "+
   " SELECT f.workspace_id,f.id,t.requirement_id FROM new_finding f CROSS JOIN target t RETURNING finding_id"+
  "), assessment_link AS ("+
   " INSERT INTO assessment_observations (workspace_id,assessment_id,response_id,observation_id) "+
   " SELECT t.workspace_id,t.assessment_id,t.response_id,f.observation_id FROM target t CROSS JOIN new_finding f RETURNING observation_id"+
  "), audit_event AS ("+
   " INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) "+
   " SELECT workspace_id,engagement_id,$8,'assessment_finding_created','finding',id,jsonb_build_object('assessment_id',$2::uuid,'response_id',$3::uuid,'visibility','internal_draft') FROM new_finding RETURNING id"+
  ") SELECT id FROM new_finding",
  [ws.workspaceId,assessmentId,responseId,title,description,recommendation||null,classification,actor]
 );
 if(!created.length) throw new Error("The assessment is not editable or the selected response does not belong to it.");
 redirect("/assessments/"+assessmentId+"/findings");
}

export async function approveFinding(formData:FormData){
 const ws=await requireInternal(REVIEW_ROLES);
 const id=clean(formData.get("finding_id"));
 if(!/^[0-9a-f-]{36}$/i.test(id))throw new Error("Select a valid finding.");
 const sql=getDb(),actor=await actorId(sql);
 const rows=await sql.query("UPDATE findings SET status='approved',visibility='approved_for_release',updated_at=now() WHERE workspace_id=$1 AND id=$2 AND status IN ('draft','under_review') AND visibility='internal_draft' RETURNING id,engagement_id",[ws.workspaceId,id]);
 if(!rows.length)throw new Error("This finding is not available for review.");
 await sql.query("INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'finding_approved','finding',$4,jsonb_build_object('visibility','internal_draft'))",[ws.workspaceId,rows[0].engagement_id,actor,id]);
 redirect("/assessments");
}
