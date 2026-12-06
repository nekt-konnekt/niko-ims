"use server";

import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const EDIT_ROLES = new Set(["owner", "admin", "lead_consultant", "consultant"]);
const clean = (v: FormDataEntryValue | null) => typeof v === "string" ? v.trim() : "";

async function requireEditor() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  if (workspace.kind !== "internal" || !EDIT_ROLES.has(workspace.role)) {
    throw new Error("Only authorised NIKO CONSULT team members can create engagements.");
  }
  return workspace;
}

export async function createEngagement(formData: FormData) {
  const workspace = await requireEditor();
  const clientId = clean(formData.get("client_id"));
  const name = clean(formData.get("name"));
  const referenceCode = clean(formData.get("reference_code")) || null;
  const startDate = clean(formData.get("start_date")) || null;
  const targetEndDate = clean(formData.get("target_end_date")) || null;
  const siteIds = [...new Set(formData.getAll("site_ids").filter((v): v is string => typeof v === "string"))];
  const frameworkVersionIds = [...new Set(formData.getAll("framework_version_ids").filter((v): v is string => typeof v === "string"))];

  if (!/^[0-9a-f-]{36}$/i.test(clientId)) throw new Error("Select a valid client.");
  if (name.length < 3 || name.length > 180) throw new Error("Engagement name must be between 3 and 180 characters.");
  if (referenceCode && referenceCode.length > 50) throw new Error("Reference code is too long.");
  if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw new Error("Invalid start date.");
  if (targetEndDate && !/^\d{4}-\d{2}-\d{2}$/.test(targetEndDate)) throw new Error("Invalid target date.");
  if (startDate && targetEndDate && targetEndDate < startDate) throw new Error("Target completion date cannot be before the start date.");
  if (siteIds.some(id => !/^[0-9a-f-]{36}$/i.test(id)) || frameworkVersionIds.some(id => !/^[0-9a-f-]{36}$/i.test(id))) throw new Error("Invalid site or framework selection.");

  const sql = getDb();
  const clientRows = await sql.query("SELECT id FROM clients WHERE workspace_id=$1 AND id=$2 LIMIT 1", [workspace.workspaceId, clientId]);
  if (!clientRows.length) throw new Error("The selected client is not in this workspace.");

  if (siteIds.length) {
    const sites = await sql.query("SELECT id FROM sites WHERE workspace_id=$1 AND client_id=$2 AND id = ANY($3::uuid[])", [workspace.workspaceId, clientId, siteIds]);
    if (sites.length !== siteIds.length) throw new Error("One or more selected sites do not belong to this client.");
  }
  if (frameworkVersionIds.length) {
    const versions = await sql.query("SELECT id FROM framework_versions WHERE id = ANY($1::uuid[])", [frameworkVersionIds]);
    if (versions.length !== frameworkVersionIds.length) throw new Error("One or more selected framework versions are unavailable.");
  }

  const user = await auth();
  const userRows = user.userId
    ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [user.userId])
    : [];
  const createdBy = userRows[0]?.id ?? null;
  const inserted = await sql.query(
    "INSERT INTO engagements (workspace_id, client_id, name, reference_code, status, start_date, target_end_date, created_by) " +
    "VALUES ($1,$2,$3,$4,'draft',$5,$6,$7) RETURNING id",
    [workspace.workspaceId, clientId, name, referenceCode, startDate, targetEndDate, createdBy]
  );
  const engagementId = inserted[0]?.id as string | undefined;
  if (!engagementId) throw new Error("The engagement could not be created.");

  if (siteIds.length) {
    await sql.query(
      "INSERT INTO engagement_sites (workspace_id, engagement_id, site_id) " +
      "SELECT $1,$2,s.id FROM sites s WHERE s.workspace_id=$1 AND s.client_id=$3 AND s.id=ANY($4::uuid[])",
      [workspace.workspaceId, engagementId, clientId, siteIds]
    );
  }
  if (frameworkVersionIds.length) {
    await sql.query(
      "INSERT INTO engagement_frameworks (workspace_id, engagement_id, framework_version_id) " +
      "SELECT $1,$2,fv.id FROM framework_versions fv WHERE fv.id=ANY($3::uuid[])",
      [workspace.workspaceId, engagementId, frameworkVersionIds]
    );
  }

  redirect("/engagements/" + engagementId);
}


async function requireEngagement(id: string) {
  const workspace = await requireEditor();
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid engagement.");
  const sql = getDb();
  const rows = await sql.query("SELECT id FROM engagements WHERE id=$1 AND workspace_id=$2", [id, workspace.workspaceId]);
  if (!rows.length) throw new Error("Engagement not found in this workspace.");
  return { workspace, sql };
}

export async function updateEngagementScope(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const { workspace, sql } = await requireEngagement(id);
  const scope = clean(formData.get("scope_statement"));
  const objectives = clean(formData.get("objectives"));
  const priority = clean(formData.get("priority"));
  if (scope.length > 8000 || objectives.length > 8000) throw new Error("Scope and objectives must be 8,000 characters or fewer.");
  if (!["low","normal","high","urgent"].includes(priority)) throw new Error("Select a valid priority.");
  await sql.query("UPDATE engagements SET scope_statement=$3, objectives=$4, priority=$5, updated_at=now() WHERE id=$1 AND workspace_id=$2", [id,workspace.workspaceId,scope||null,objectives||null,priority]);
  await sql.query("INSERT INTO engagement_activity(workspace_id,engagement_id,event_type,summary) VALUES($1,$2,'scope_updated','Engagement scope, objectives and priority updated')", [workspace.workspaceId,id]);
  redirect("/engagements/"+id);
}

export async function addEngagementMilestone(formData: FormData) {
  const id=clean(formData.get("engagement_id"));
  const {workspace,sql}=await requireEngagement(id);
  const name=clean(formData.get("name")), description=clean(formData.get("description"))||null, due=clean(formData.get("due_date"))||null;
  if(name.length<2||name.length>180) throw new Error("Milestone name must be 2–180 characters.");
  if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error("Invalid milestone date.");
  await sql.query("INSERT INTO engagement_milestones(workspace_id,engagement_id,name,description,due_date) VALUES($1,$2,$3,$4,$5)",[workspace.workspaceId,id,name,description,due]);
  await sql.query("INSERT INTO engagement_activity(workspace_id,engagement_id,event_type,summary) VALUES($1,$2,'milestone_added',$3)",[workspace.workspaceId,id,"Milestone added: "+name]);
  redirect("/engagements/"+id);
}

export async function addEngagementDeliverable(formData: FormData) {
  const id=clean(formData.get("engagement_id"));
  const {workspace,sql}=await requireEngagement(id);
  const name=clean(formData.get("name")), description=clean(formData.get("description"))||null, due=clean(formData.get("due_date"))||null;
  if(name.length<2||name.length>180) throw new Error("Deliverable name must be 2–180 characters.");
  if(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error("Invalid deliverable date.");
  await sql.query("INSERT INTO engagement_deliverables(workspace_id,engagement_id,name,description,due_date) VALUES($1,$2,$3,$4,$5)",[workspace.workspaceId,id,name,description,due]);
  await sql.query("INSERT INTO engagement_activity(workspace_id,engagement_id,event_type,summary) VALUES($1,$2,'deliverable_added',$3)",[workspace.workspaceId,id,"Deliverable added: "+name]);
  redirect("/engagements/"+id);
}



const DELIVERY_MANAGERS = new Set(["owner", "admin", "lead_consultant"]);
const MILESTONE_STATES = new Set(["pending", "in_progress", "completed", "blocked"]);
const DELIVERABLE_STATES = new Set(["not_started", "in_progress", "submitted", "accepted", "rejected"]);

async function validateEngagementOwner(sql: ReturnType<typeof getDb>, workspaceId: string, engagementId: string, userId: string) {
  if (!userId) return null;
  const rows = await sql.query(
    "SELECT em.user_id FROM engagement_members em JOIN workspace_members wm ON wm.user_id=em.user_id AND wm.workspace_id=em.workspace_id WHERE em.workspace_id=$1 AND em.engagement_id=$2 AND em.user_id=$3",
    [workspaceId, engagementId, userId]
  );
  if (!rows.length) throw new Error("The owner must be assigned to this engagement team.");
  return userId;
}

export async function updateEngagementMilestone(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const milestoneId = clean(formData.get("milestone_id"));
  const { workspace, sql } = await requireEngagement(id);
  if (!DELIVERY_MANAGERS.has(workspace.role)) throw new Error("Only workspace owners, admins and lead consultants can manage milestone ownership and status.");
  const status = clean(formData.get("status"));
  const ownerId = clean(formData.get("owner_user_id"));
  if (!MILESTONE_STATES.has(status)) throw new Error("Select a valid milestone status.");
  if (!/^[0-9a-f-]{36}$/i.test(milestoneId)) throw new Error("Invalid milestone.");
  const owner = await validateEngagementOwner(sql, workspace.workspaceId, id, ownerId);
  const rows = await sql.query(
    "UPDATE engagement_milestones SET status=$4, owner_user_id=$5, completed_at=CASE WHEN $4='completed' THEN COALESCE(completed_at,now()) ELSE NULL END, updated_at=now() WHERE id=$1 AND workspace_id=$2 AND engagement_id=$3 RETURNING name",
    [milestoneId, workspace.workspaceId, id, status, owner]
  );
  if (!rows.length) throw new Error("Milestone not found.");
  await sql.query("INSERT INTO engagement_activity(workspace_id,engagement_id,event_type,summary) VALUES($1,$2,'milestone_updated',$3)", [workspace.workspaceId,id,"Milestone updated: "+rows[0].name]);
  redirect("/engagements/"+id);
}

export async function updateEngagementDeliverable(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const deliverableId = clean(formData.get("deliverable_id"));
  const { workspace, sql } = await requireEngagement(id);
  if (!DELIVERY_MANAGERS.has(workspace.role)) throw new Error("Only workspace owners, admins and lead consultants can manage deliverable ownership and review.");
  const status = clean(formData.get("status"));
  const ownerId = clean(formData.get("owner_user_id"));
  if (!DELIVERABLE_STATES.has(status)) throw new Error("Select a valid deliverable status.");
  if (!/^[0-9a-f-]{36}$/i.test(deliverableId)) throw new Error("Invalid deliverable.");
  const owner = await validateEngagementOwner(sql, workspace.workspaceId, id, ownerId);
  const actor = await auth();
  const actorRows = actor.userId ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [actor.userId]) : [];
  const reviewerId = actorRows[0]?.id ?? null;
  const rows = await sql.query(
    "UPDATE engagement_deliverables SET status=$4, owner_user_id=$5, reviewed_by=CASE WHEN $4 IN ('accepted','rejected') THEN $6 ELSE reviewed_by END, reviewed_at=CASE WHEN $4 IN ('accepted','rejected') THEN now() ELSE reviewed_at END, updated_at=now() WHERE id=$1 AND workspace_id=$2 AND engagement_id=$3 RETURNING name",
    [deliverableId, workspace.workspaceId, id, status, owner, reviewerId]
  );
  if (!rows.length) throw new Error("Deliverable not found.");
  await sql.query("INSERT INTO engagement_activity(workspace_id,engagement_id,actor_user_id,event_type,summary,metadata) VALUES($1,$2,$3,'deliverable_updated',$4,$5::jsonb)", [workspace.workspaceId,id,reviewerId,"Deliverable updated: "+rows[0].name,JSON.stringify({status,owner_user_id:owner})]);
  redirect("/engagements/"+id);
}

const ASSIGNABLE_ROLES = new Set(["lead_consultant", "consultant", "reviewer", "project_coordinator"]);
const TEAM_MANAGERS = new Set(["owner", "admin", "lead_consultant"]);

export async function assignEngagementMember(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const { workspace, sql } = await requireEngagement(id);
  if (!TEAM_MANAGERS.has(workspace.role)) throw new Error("Only workspace owners, admins and lead consultants can manage the engagement team.");
  const userId = clean(formData.get("user_id"));
  const role = clean(formData.get("engagement_role"));
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw new Error("Select a valid team member.");
  if (!ASSIGNABLE_ROLES.has(role)) throw new Error("Select a valid engagement role.");

  const members = await sql.query(
    "SELECT u.id FROM app_users u JOIN workspace_members wm ON wm.user_id=u.id WHERE wm.workspace_id=$1 AND u.id=$2 AND wm.role::text IN ('owner','admin','lead_consultant','consultant','reviewer') LIMIT 1",
    [workspace.workspaceId, userId]
  );
  if (!members.length) throw new Error("That person is not an eligible member of the NIKO CONSULT workspace.");

  await sql.query(
    "INSERT INTO engagement_members(workspace_id,engagement_id,user_id,engagement_role) VALUES($1,$2,$3,$4) ON CONFLICT (engagement_id,user_id) DO UPDATE SET engagement_role=EXCLUDED.engagement_role",
    [workspace.workspaceId, id, userId, role]
  );
  const actor = await auth();
  const actorRows = actor.userId ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [actor.userId]) : [];
  await sql.query(
    "INSERT INTO engagement_activity(workspace_id,engagement_id,actor_user_id,event_type,summary,metadata) VALUES($1,$2,$3,'team_member_assigned',$4,$5::jsonb)",
    [workspace.workspaceId, id, actorRows[0]?.id ?? null, "Team member assigned or updated", JSON.stringify({ user_id: userId, engagement_role: role })]
  );
  redirect("/engagements/" + id);
}

export async function removeEngagementMember(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const { workspace, sql } = await requireEngagement(id);
  if (!TEAM_MANAGERS.has(workspace.role)) throw new Error("Only workspace owners, admins and lead consultants can manage the engagement team.");
  const userId = clean(formData.get("user_id"));
  if (!/^[0-9a-f-]{36}$/i.test(userId)) throw new Error("Select a valid team member.");
  const removed = await sql.query(
    "DELETE FROM engagement_members WHERE workspace_id=$1 AND engagement_id=$2 AND user_id=$3 RETURNING user_id",
    [workspace.workspaceId, id, userId]
  );
  if (removed.length) {
    const actor = await auth();
    const actorRows = actor.userId ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [actor.userId]) : [];
    await sql.query(
      "INSERT INTO engagement_activity(workspace_id,engagement_id,actor_user_id,event_type,summary,metadata) VALUES($1,$2,$3,'team_member_removed','Team member removed from engagement',$4::jsonb)",
      [workspace.workspaceId, id, actorRows[0]?.id ?? null, JSON.stringify({ user_id: userId })]
    );
  }
  redirect("/engagements/" + id);
}


const LIFECYCLE_TRANSITIONS: Record<string, string[]> = {
  draft: ["active", "archived"],
  active: ["on_hold", "completed"],
  on_hold: ["active", "completed"],
  completed: ["archived"],
  archived: [],
};

export async function transitionEngagementStatus(formData: FormData) {
  const id = clean(formData.get("engagement_id"));
  const nextStatus = clean(formData.get("status"));
  const { workspace, sql } = await requireEngagement(id);
  if (!DELIVERY_MANAGERS.has(workspace.role)) {
    throw new Error("Only workspace owners, admins and lead consultants can change engagement lifecycle status.");
  }
  if (!Object.prototype.hasOwnProperty.call(LIFECYCLE_TRANSITIONS, nextStatus)) {
    throw new Error("Select a valid engagement status.");
  }
  const currentRows = await sql.query(
    "SELECT status FROM engagements WHERE id=$1 AND workspace_id=$2 FOR UPDATE",
    [id, workspace.workspaceId]
  );
  const current = String(currentRows[0]?.status ?? "");
  if (!LIFECYCLE_TRANSITIONS[current]?.includes(nextStatus)) {
    throw new Error("This engagement status transition is not permitted.");
  }
  if (nextStatus === "active") {
    const leads = await sql.query(
      "SELECT 1 FROM engagement_members WHERE workspace_id=$1 AND engagement_id=$2 AND engagement_role='lead_consultant' LIMIT 1",
      [workspace.workspaceId, id]
    );
    if (!leads.length) throw new Error("Assign a lead consultant before activating this engagement.");
  }
  if (nextStatus === "completed") {
    const [milestones, deliverables] = await Promise.all([
      sql.query("SELECT count(*)::int AS total, count(*) FILTER (WHERE status='completed')::int AS done FROM engagement_milestones WHERE workspace_id=$1 AND engagement_id=$2", [workspace.workspaceId,id]),
      sql.query("SELECT count(*)::int AS total, count(*) FILTER (WHERE status='accepted')::int AS done FROM engagement_deliverables WHERE workspace_id=$1 AND engagement_id=$2", [workspace.workspaceId,id])
    ]);
    if (Number(milestones[0]?.total ?? 0) !== Number(milestones[0]?.done ?? 0)) {
      throw new Error("Complete all engagement milestones before completing the engagement.");
    }
    if (Number(deliverables[0]?.total ?? 0) !== Number(deliverables[0]?.done ?? 0)) {
      throw new Error("All engagement deliverables must be accepted before completion.");
    }
  }
  const actor = await auth();
  const actorRows = actor.userId ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [actor.userId]) : [];
  const actorId = actorRows[0]?.id ?? null;
  await sql.query(
    "UPDATE engagements SET status=$3, actual_end_date=CASE WHEN $3='completed' THEN CURRENT_DATE ELSE actual_end_date END, updated_by=$4, updated_at=now() WHERE id=$1 AND workspace_id=$2",
    [id,workspace.workspaceId,nextStatus,actorId]
  );
  const summary = "Engagement status changed from " + current + " to " + nextStatus;
  await sql.query(
    "INSERT INTO engagement_activity(workspace_id,engagement_id,actor_user_id,event_type,summary,metadata) VALUES($1,$2,$3,'status_changed',$4,$5::jsonb)",
    [workspace.workspaceId,id,actorId,summary,JSON.stringify({from:current,to:nextStatus})]
  );
  await sql.query(
    "INSERT INTO audit_logs(workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,$2,$3,'engagement.status_changed','engagement',$2,$4::jsonb)",
    [workspace.workspaceId,id,actorId,JSON.stringify({from:current,to:nextStatus})]
  );
  redirect("/engagements/" + id);
}
