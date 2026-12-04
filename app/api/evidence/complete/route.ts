import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { ALLOWED_EVIDENCE_TYPES, getR2Config, MAX_EVIDENCE_BYTES, safeFilename } from "@/lib/r2";

export const runtime = "nodejs";
const EDIT_ROLES = new Set(["owner","admin","lead_consultant","consultant"]);
const clean = (v: unknown) => typeof v === "string" ? v.trim() : "";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session.userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const workspace = await getCurrentWorkspace();
    if (!workspace || workspace.kind !== "internal" || !EDIT_ROLES.has(workspace.role)) {
      return NextResponse.json({ error: "You are not authorised to register evidence in this workspace." }, { status: 403 });
    }
    const body = await request.json() as Record<string, unknown>;
    const title = clean(body.title), description = clean(body.description), filename = safeFilename(clean(body.filename));
    const objectKey = clean(body.objectKey), contentType = clean(body.contentType), engagementId = clean(body.engagementId);
    const evidenceType = clean(body.evidenceType), responseId = clean(body.responseId), findingId = clean(body.findingId);
    if (title.length < 2 || title.length > 180) return NextResponse.json({ error: "Evidence title must be 2–180 characters." }, { status: 400 });
    if (description.length > 4000) return NextResponse.json({ error: "Description must be 4,000 characters or fewer." }, { status: 400 });
    if (!/^[0-9a-f-]{36}$/i.test(engagementId)) return NextResponse.json({ error: "Select a valid engagement." }, { status: 400 });
    if (responseId && !/^[0-9a-f-]{36}$/i.test(responseId)) return NextResponse.json({ error: "Invalid assessment response." }, { status: 400 });
    if (findingId && !/^[0-9a-f-]{36}$/i.test(findingId)) return NextResponse.json({ error: "Invalid finding." }, { status: 400 });
    if (!["document","photograph","record","interview","other"].includes(evidenceType)) return NextResponse.json({ error: "Select a valid evidence category." }, { status: 400 });
    if (!ALLOWED_EVIDENCE_TYPES[contentType] || !objectKey.startsWith(`evidence/${workspace.workspaceId}/`)) return NextResponse.json({ error: "Upload reference is invalid." }, { status: 400 });

    const { client, bucket } = getR2Config();
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));
    const size = Number(head.ContentLength ?? 0);
    if (size < 1 || size > MAX_EVIDENCE_BYTES || head.ContentType !== contentType) {
      return NextResponse.json({ error: "Uploaded file failed size or content-type verification." }, { status: 400 });
    }

    const sql = getDb();
    const users = await sql.query("SELECT id FROM app_users WHERE clerk_user_id=$1 LIMIT 1", [session.userId]);
    const actorId = users[0]?.id ?? null;
    const inserted = await sql.query(
      "WITH new_evidence AS (" +
        " INSERT INTO evidence (workspace_id,engagement_id,title,description,evidence_type,captured_by,visibility) " +
        " SELECT $1,$2,$3,$4,$5,$6,'internal_draft' WHERE " +
        " EXISTS (SELECT 1 FROM engagements WHERE workspace_id=$1 AND id=$2) AND " +
        " ($7::uuid IS NULL OR EXISTS (SELECT 1 FROM assessment_responses ar JOIN assessments a ON a.workspace_id=ar.workspace_id AND a.id=ar.assessment_id WHERE ar.workspace_id=$1 AND ar.id=$7 AND a.engagement_id=$2)) AND " +
        " ($8::uuid IS NULL OR EXISTS (SELECT 1 FROM findings f WHERE f.workspace_id=$1 AND f.id=$8 AND f.engagement_id=$2)) " +
        " RETURNING id" +
      "), new_file AS (" +
        " INSERT INTO evidence_files (workspace_id,evidence_id,object_key,original_filename,content_type,size_bytes,uploaded_by) " +
        " SELECT $1,id,$9,$10,$11,$12,$6 FROM new_evidence RETURNING id,evidence_id" +
      "), response_link AS (" +
        " INSERT INTO response_evidence (workspace_id,response_id,evidence_id) SELECT $1,$7,evidence_id FROM new_file WHERE $7::uuid IS NOT NULL RETURNING evidence_id" +
      "), finding_link AS (" +
        " INSERT INTO finding_evidence (workspace_id,finding_id,evidence_id) SELECT $1,$8,evidence_id FROM new_file WHERE $8::uuid IS NOT NULL RETURNING evidence_id" +
      "), audit_event AS (" +
        " INSERT INTO audit_logs (workspace_id,engagement_id,actor_user_id,action,entity_type,entity_id,metadata) " +
        " SELECT $1,$2,$6,'evidence_uploaded','evidence',e.id,jsonb_build_object('filename',$10,'content_type',$11,'size_bytes',$12) FROM new_evidence e RETURNING id" +
      ") SELECT e.id FROM new_evidence e JOIN new_file f ON f.evidence_id=e.id",
      [workspace.workspaceId,engagementId,title,description||null,evidenceType,actorId,responseId||null,findingId||null,objectKey,filename,contentType,size]
    );
    if (!inserted.length) return NextResponse.json({ error: "The engagement or linked assessment record was not found in this workspace." }, { status: 400 });
    return NextResponse.json({ id: inserted[0].id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save evidence metadata.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
