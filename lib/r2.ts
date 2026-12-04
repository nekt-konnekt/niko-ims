import "server-only";
import { S3Client } from "@aws-sdk/client-s3";

export function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error("Private evidence storage is not configured. Add the R2 environment variables in the deployment settings.");
  }
  return { bucket, client: new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  }) };
}
export const MAX_EVIDENCE_BYTES = 15 * 1024 * 1024;
export const ALLOWED_EVIDENCE_TYPES: Record<string,string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "text/plain": ".txt",
  "text/csv": ".csv",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
};
export function safeFilename(name: string) {
  return name.split(String.fromCharCode(92)).join("_").split("/").join("_").split(String.fromCharCode(0)).join("_").split(String.fromCharCode(13)).join("_").split(String.fromCharCode(10)).join("_").split(String.fromCharCode(9)).join("_").trim().slice(0, 180) || "evidence-file";
}
