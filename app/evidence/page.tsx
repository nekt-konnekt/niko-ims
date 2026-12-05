import { ModulePage } from "@/components/module-ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { EvidenceUploader } from "@/components/evidence-uploader";

type Engagement={id:string;name:string;client_name:string};
type LinkOption={id:string;label:string;engagement_id:string};
const EDIT_ROLES = new Set(["owner","admin","lead_consultant","consultant"]);
type EvidenceRow={id:string;title:string;description:string|null;evidence_type:string;visibility:string;created_at:string;original_filename:string;content_type:string;size_bytes:string;engagement_name:string;client_name:string;uploader:string|null};
export default async function EvidencePage() {
  if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const ws=await getCurrentWorkspace();
  if(!ws||ws.kind!=="internal") redirect("/dashboard");
  const sql=getDb();
  const [engagements,responses,findings,evidence]=await Promise.all([
    sql.query("SELECT e.id,e.name,c.name AS client_name FROM engagements e JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id WHERE e.workspace_id=$1 AND e.status<>'archived' ORDER BY e.updated_at DESC",[ws.workspaceId]) as unknown as Promise<Engagement[]>,
    sql.query("SELECT ar.id,a.engagement_id,r.reference_code||' · '||q.question_text AS label FROM assessment_responses ar JOIN assessments a ON a.workspace_id=ar.workspace_id AND a.id=ar.assessment_id JOIN assessment_questions q ON q.id=ar.question_id JOIN requirements r ON r.id=q.requirement_id WHERE ar.workspace_id=$1 ORDER BY a.updated_at DESC LIMIT 250",[ws.workspaceId]) as unknown as Promise<LinkOption[]>,
    sql.query("SELECT f.id,f.engagement_id,f.title AS label FROM findings f WHERE f.workspace_id=$1 ORDER BY f.created_at DESC LIMIT 250",[ws.workspaceId]) as unknown as Promise<LinkOption[]>,
    sql.query("SELECT e.id,e.title,e.description,e.evidence_type,e.visibility,e.created_at,ef.original_filename,ef.content_type,ef.size_bytes::text,eng.name AS engagement_name,c.name AS client_name,u.display_name AS uploader FROM evidence e JOIN evidence_files ef ON ef.workspace_id=e.workspace_id AND ef.evidence_id=e.id JOIN engagements eng ON eng.workspace_id=e.workspace_id AND eng.id=e.engagement_id JOIN clients c ON c.workspace_id=eng.workspace_id AND c.id=eng.client_id LEFT JOIN app_users u ON u.id=ef.uploaded_by WHERE e.workspace_id=$1 AND e.visibility<>'revoked' ORDER BY e.created_at DESC LIMIT 100",[ws.workspaceId]) as unknown as Promise<EvidenceRow[]>,
  ]);
  const canUpload=EDIT_ROLES.has(ws.role);
  return <ModulePage>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">NIKO CONSULT · QUALITY & DELIVERY</div><h1 className="mt-2 text-3xl font-bold text-slate-900">Documents & evidence</h1><p className="mt-2 text-sm text-slate-500">Keep objective evidence securely connected to engagements, assessment responses and findings.</p></div><span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">{evidence.length} records shown</span></div>
    {canUpload?<EvidenceUploader engagements={engagements} responses={responses} findings={findings}/>:<p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">You have read-only access to this evidence register.</p>}
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="text-sm font-bold text-slate-800">Evidence register</h2><p className="mt-1 text-xs text-slate-500">Private files · workspace restricted</p></div></div>
    {evidence.length? <div className="divide-y divide-slate-100">{evidence.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="min-w-0 flex-1"><Link href={"/evidence/"+item.id} className="text-sm font-semibold text-slate-800 hover:text-emerald-800">{item.title}</Link><p className="mt-1 truncate text-xs text-slate-500">{item.original_filename} · {item.engagement_name} · {item.client_name}</p><p className="mt-1 text-[11px] text-slate-400">{item.evidence_type.replaceAll("_"," ")} · {(Number(item.size_bytes)/1024/1024).toFixed(2)} MB · {new Date(item.created_at).toLocaleDateString()}</p></div><Link href={"/api/evidence/"+item.id+"/download"} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">Download</Link></div>)}</div>:<div className="p-12 text-center"><p className="text-sm font-semibold text-slate-700">No evidence uploaded yet</p><p className="mt-2 text-xs text-slate-500">Upload the first document or photograph and link it to an engagement.</p></div>}</section>
  </ModulePage>;
}
