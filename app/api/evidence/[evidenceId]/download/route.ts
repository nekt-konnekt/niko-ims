import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { getR2Config } from "@/lib/r2";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ evidenceId: string }> }) {
  const session = await auth();
  if (!session.userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const workspace = await getCurrentWorkspace();
  if (!workspace || workspace.kind !== "internal") return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  const { evidenceId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(evidenceId)) return NextResponse.json({ error: "Invalid evidence reference." }, { status: 400 });
  const sql = getDb();
  const rows = await sql.query(
    "SELECT ef.object_key,ef.original_filename,ef.content_type FROM evidence e JOIN evidence_files ef ON ef.workspace_id=e.workspace_id AND ef.evidence_id=e.id WHERE e.workspace_id=$1 AND e.id=$2 AND e.visibility<>'revoked' ORDER BY ef.created_at DESC LIMIT 1",
    [workspace.workspaceId,evidenceId]
  ) as Array<{object_key:string;original_filename:string;content_type:string}>;
  if (!rows.length) return NextResponse.json({ error: "Evidence not found." }, { status: 404 });
  const { client,bucket } = getR2Config();
  const url = await getSignedUrl(client,new GetObjectCommand({
    Bucket:bucket,Key:rows[0].object_key,
    ResponseContentDisposition:`attachment; filename="${rows[0].original_filename.replace(/["\\\\\\r\\n]/g,"_")}"`,
    ResponseContentType:rows[0].content_type,
  }),{expiresIn:60});
  return NextResponse.redirect(url);
}
