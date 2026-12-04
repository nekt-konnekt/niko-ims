import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getCurrentWorkspace } from "@/lib/workspace";
import { ALLOWED_EVIDENCE_TYPES, getR2Config, MAX_EVIDENCE_BYTES, safeFilename } from "@/lib/r2";

export const runtime = "nodejs";
const EDIT_ROLES = new Set(["owner","admin","lead_consultant","consultant"]);

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session.userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    const workspace = await getCurrentWorkspace();
    if (!workspace || workspace.kind !== "internal" || !EDIT_ROLES.has(workspace.role)) {
      return NextResponse.json({ error: "You are not authorised to upload evidence in this workspace." }, { status: 403 });
    }
    const body = await request.json() as { filename?: string; contentType?: string; size?: number };
    const filename = safeFilename(typeof body.filename === "string" ? body.filename : "");
    const contentType = typeof body.contentType === "string" ? body.contentType : "";
    const size = Number(body.size);
    if (!ALLOWED_EVIDENCE_TYPES[contentType]) return NextResponse.json({ error: "File type is not supported. Use PDF, JPG, PNG, WEBP, TXT, CSV, DOCX, XLSX or PPTX." }, { status: 415 });
    if (!Number.isSafeInteger(size) || size < 1 || size > MAX_EVIDENCE_BYTES) return NextResponse.json({ error: "File must be between 1 byte and 15 MB." }, { status: 413 });
    if (filename.length < 1) return NextResponse.json({ error: "Choose a file with a valid filename." }, { status: 400 });
    const { client, bucket } = getR2Config();
    const key = `evidence/${workspace.workspaceId}/${randomUUID()}${ALLOWED_EVIDENCE_TYPES[contentType]}`;
    const uploadUrl = await getSignedUrl(client, new PutObjectCommand({
      Bucket: bucket, Key: key, ContentType: contentType,
      Metadata: { "workspace-id": workspace.workspaceId },
    }), { expiresIn: 300 });
    return NextResponse.json({ uploadUrl, objectKey: key, contentType, maxBytes: MAX_EVIDENCE_BYTES });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not prepare the upload.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
