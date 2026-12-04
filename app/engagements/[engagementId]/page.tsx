import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

export default async function EngagementDetailPage({params}:{params:Promise<{engagementId:string}>}) {
  const {engagementId}=await params;
  if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace=await getCurrentWorkspace();
  if(!workspace) redirect("/dashboard");
  const sql=getDb();
  const rows=await sql.query("SELECT e.id,e.name,e.reference_code,e.status,e.start_date,e.target_end_date,c.name AS client_name FROM engagements e JOIN clients c ON c.id=e.client_id AND c.workspace_id=e.workspace_id WHERE e.workspace_id=$1 AND e.id=$2 LIMIT 1",[workspace.workspaceId,engagementId]) as Array<{id:string;name:string;reference_code:string|null;status:string;start_date:string|null;target_end_date:string|null;client_name:string}>;
  const e=rows[0]; if(!e) notFound();
  const [sites,frameworks]=await Promise.all([
    sql.query("SELECT s.name,s.site_code,s.region FROM engagement_sites es JOIN sites s ON s.id=es.site_id AND s.workspace_id=es.workspace_id WHERE es.workspace_id=$1 AND es.engagement_id=$2 ORDER BY s.name",[workspace.workspaceId,engagementId]).then(rows=>rows as Array<{name:string;site_code:string|null;region:string|null}>),
    sql.query("SELECT f.code,f.name,fv.version_label FROM engagement_frameworks ef JOIN framework_versions fv ON fv.id=ef.framework_version_id JOIN frameworks f ON f.id=fv.framework_id WHERE ef.workspace_id=$1 AND ef.engagement_id=$2 ORDER BY f.name",[workspace.workspaceId,engagementId]).then(rows=>rows as Array<{code:string;name:string;version_label:string}>)
  ]);
  return <div className="min-h-screen bg-[#f7f8fa]"><header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-8"><div className="text-xs text-slate-500"><Link href="/dashboard">Workspace</Link> / <Link href="/engagements">Engagements</Link> / <strong className="text-slate-800">{e.name}</strong></div><Link href="/engagements" className="text-xs font-semibold text-emerald-700">All engagements</Link></header>
  <main className="mx-auto max-w-5xl space-y-6 px-6 py-10"><Link href="/engagements" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft size={14}/> Back to engagements</Link>
  <section className="rounded-xl border border-slate-200 bg-white p-6"><div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">Engagement workspace · {e.reference_code||"Unreferenced"}</div><div className="mt-2 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold tracking-tight">{e.name}</h1><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-800">{e.status.replace("_"," ")}</span></div><p className="mt-2 text-sm text-slate-500">{e.client_name}</p><div className="mt-6 flex flex-wrap gap-6 text-xs text-slate-500"><span className="inline-flex items-center gap-2"><CalendarDays size={14}/> Start: {e.start_date||"Not scheduled"}</span><span className="inline-flex items-center gap-2"><CalendarDays size={14}/> Target: {e.target_end_date||"Not set"}</span></div></section>
  <div className="grid gap-6 md:grid-cols-2"><section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="mb-4 font-bold">Included sites</h2>{sites.length?sites.map(s=><div key={s.name} className="flex items-start gap-3 border-t border-slate-100 py-3"><MapPin size={16} className="mt-0.5 text-emerald-700"/><div className="text-sm font-semibold">{s.name}<div className="mt-1 text-xs font-normal text-slate-500">{[s.site_code,s.region].filter(Boolean).join(" · ")}</div></div></div>):<p className="text-sm text-slate-500">No sites linked yet.</p>}</section>
  <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="mb-4 font-bold">Applicable frameworks</h2>{frameworks.length?frameworks.map(f=><div key={f.code} className="border-t border-slate-100 py-3"><div className="text-sm font-semibold">{f.code} · {f.name}</div><div className="mt-1 text-xs text-slate-500">{f.version_label}</div></div>):<p className="text-sm leading-6 text-slate-500">No framework versions attached. Configure and activate the framework catalogue before assessment setup.</p>}</section></div>
  <section className="rounded-xl border border-dashed border-slate-300 bg-white p-6"><h2 className="font-bold">Next: assessment setup</h2><p className="mt-2 text-sm text-slate-500">The engagement record is ready to become the parent workspace for assessments, evidence, observations, findings and corrective actions. Those workflows are the next build stage.</p></section></main></div>;
}
