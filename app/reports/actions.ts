"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const REVIEW_ROLES = new Set(["owner", "admin", "lead_consultant", "reviewer"]);

export async function releaseAssessmentReport(formData: FormData) {
  const workspace = await getCurrentWorkspace();
  if (!workspace || workspace.kind !== "internal" || !REVIEW_ROLES.has(workspace.role)) {
    throw new Error("Only an authorised NIKO reviewer can release a client report.");
  }

  const assessmentId = String(formData.get("assessment_id") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(assessmentId)) throw new Error("Select a valid assessment.");

  const sql = getDb();
  const session = await auth();
  const actors = session.userId
    ? await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [session.userId])
    : [];
  const actorId = actors[0]?.id ?? null;

  const snapshots = await sql.query(
    `SELECT jsonb_build_object(
      'report_type', 'Integrated Management Systems Assessment',
      'assessment_id', a.id,
      'assessment_name', a.name,
      'completed_at', a.completed_at,
      'client_name', c.name,
      'client_legal_name', c.legal_name,
      'client_industry', c.industry,
      'engagement_name', e.name,
      'engagement_reference', e.reference_code,
      'scope_statement', e.scope_statement,
      'objectives', e.objectives,
      'frameworks', COALESCE((
        SELECT jsonb_agg(DISTINCT jsonb_build_object('code', f.code, 'name', f.name, 'edition', fv.version_label))
        FROM engagement_frameworks ef
        JOIN framework_versions fv ON fv.id=ef.framework_version_id AND fv.is_active=true
        JOIN frameworks f ON f.id=fv.framework_id
        WHERE ef.workspace_id=a.workspace_id AND ef.engagement_id=a.engagement_id
      ), '[]'::jsonb),
      'responses', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'framework_code', f.code,
          'framework_name', f.name,
          'edition', fv.version_label,
          'reference', r.reference_code,
          'criterion', r.title,
          'question', q.question_text,
          'result', ar.status::text,
          'response', ar.response_text,
          'evidence', COALESCE((
            SELECT jsonb_agg(jsonb_build_object('title', ev.title, 'type', ev.evidence_type, 'filename', ef.original_filename))
            FROM response_evidence re
            JOIN evidence ev ON ev.workspace_id=re.workspace_id AND ev.id=re.evidence_id
            JOIN evidence_files ef ON ef.workspace_id=ev.workspace_id AND ef.evidence_id=ev.id
            WHERE re.workspace_id=ar.workspace_id AND re.response_id=ar.id
              AND ev.visibility::text IN ('approved_for_release','released_to_client')
          ), '[]'::jsonb)
        ) ORDER BY f.code, r.sort_order, r.reference_code, q.sort_order)
        FROM assessment_responses ar
        JOIN assessment_questions q ON q.id=ar.question_id
        JOIN requirements r ON r.id=q.requirement_id
        JOIN framework_versions fv ON fv.id=r.framework_version_id
        JOIN frameworks f ON f.id=fv.framework_id
        WHERE ar.workspace_id=a.workspace_id AND ar.assessment_id=a.id
          AND ar.visibility::text IN ('approved_for_release','released_to_client')
      ), '[]'::jsonb),
      'findings', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'title', fi.title,
          'description', fi.description,
          'classification', fi.classification,
          'status', fi.status::text,
          'recommendation', fi.recommendation
        ) ORDER BY fi.created_at)
        FROM assessment_observations ao
        JOIN findings fi ON fi.workspace_id=ao.workspace_id AND fi.observation_id=ao.observation_id
        WHERE ao.workspace_id=a.workspace_id AND ao.assessment_id=a.id
          AND fi.visibility::text IN ('approved_for_release','released_to_client')
          AND fi.status::text IN ('approved','action_required','closed')
      ), '[]'::jsonb),
      'corrective_actions', COALESCE((
        SELECT jsonb_agg(jsonb_build_object('title', ca.title, 'description', ca.description, 'status', ca.status::text, 'due_date', ca.due_date))
        FROM corrective_actions ca
        JOIN findings fi ON fi.workspace_id=ca.workspace_id AND fi.id=ca.finding_id
        JOIN assessment_observations ao ON ao.workspace_id=fi.workspace_id AND ao.observation_id=fi.observation_id
        WHERE ca.workspace_id=a.workspace_id AND ca.engagement_id=a.engagement_id
          AND ao.assessment_id=a.id
          AND ca.visibility::text IN ('approved_for_release','released_to_client')
          AND fi.visibility::text IN ('approved_for_release','released_to_client')
      ), '[]'::jsonb)
    ) AS snapshot,
    a.engagement_id
    FROM assessments a
    JOIN engagements e ON e.workspace_id=a.workspace_id AND e.id=a.engagement_id
    JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id
    WHERE a.workspace_id=$1 AND a.id=$2 AND a.status='completed' AND a.completed_at IS NOT NULL
    LIMIT 1`,
    [workspace.workspaceId, assessmentId]
  );

  if (!snapshots.length) {
    throw new Error("Only a completed and approved assessment can be released as a client report.");
  }

  const row = snapshots[0] as { snapshot: Record<string, unknown>; engagement_id: string };
  const inserted = await sql.query(
    `INSERT INTO record_releases (workspace_id, engagement_id, record_type, record_id, release_version, snapshot, released_by)
     SELECT $1, $2, 'assessment_report', $3,
       COALESCE(MAX(release_version), 0) + 1, $4::jsonb, $5
     FROM record_releases
     WHERE workspace_id=$1 AND record_type='assessment_report' AND record_id=$3
     RETURNING id, release_version`,
    [workspace.workspaceId, row.engagement_id, assessmentId, JSON.stringify(row.snapshot), actorId]
  );

  await sql.query(
    "INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) VALUES ($1,$2,$3,'assessment_report_released','assessment_report',$4,$5::jsonb)",
    [workspace.workspaceId, row.engagement_id, actorId, assessmentId, JSON.stringify({ release_id: inserted[0].id, release_version: inserted[0].release_version })]
  );

  redirect("/reports/" + assessmentId);
}
