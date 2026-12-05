import { ModulePage } from "@/components/module-ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, AlertTriangle, BriefcaseBusiness, CheckCircle2, ClipboardCheck, FileText, ShieldAlert } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

type MetricRow={clients:number;engagements:number;active_engagements:number;assessments:number;open_findings:number;open_actions:number;overdue_actions:number;evidence_records:number};
type EngagementRow={id:string;name:string;client_name:string;status:string;priority:string|null;target_end_date:string|null;assessment_count:number;finding_count:number;action_count:number};
type ActionRow={id:string;title:string;status:string;due_date:string;engagement_name:string;client_name:string;owner_name:string|null};
type StatusRow={status:string;total:number};
export default async function ReportsPage(){
 if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
 const ws=await getCurrentWorkspace();
 if(!ws||ws.kind!=="internal") redirect("/dashboard");
 const sql=getDb();
 const [metricRows,engagements,overdue,assessmentStatuses,findingsByClass]=await Promise.all([
  sql.query(`SELECT
   (SELECT count(*)::int FROM clients WHERE workspace_id=$1) AS clients,
   (SELECT count(*)::int FROM engagements WHERE workspace_id=$1 AND status::text<>'archived') AS engagements,
   (SELECT count(*)::int FROM engagements WHERE workspace_id=$1 AND status::text='active') AS active_engagements,
   (SELECT count(*)::int FROM assessments WHERE workspace_id=$1) AS assessments,
   (SELECT count(*)::int FROM findings WHERE workspace_id=$1 AND status::text NOT IN ('closed','rejected')) AS open_findings,
   (SELECT count(*)::int FROM corrective_actions WHERE workspace_id=$1 AND status::text NOT IN ('verified','cancelled')) AS open_actions,
   (SELECT count(*)::int FROM corrective_actions WHERE workspace_id=$1 AND due_date<CURRENT_DATE AND status::text NOT IN ('verified','cancelled')) AS overdue_actions,
   (SELECT count(*)::int FROM evidence WHERE workspace_id=$1 AND visibility::text<>'revoked') AS evidence_records`,[ws.workspaceId]) as unknown as Promise<MetricRow[]>,
  sql.query(`SELECT e.id,e.name,c.name AS client_name,e.status::text AS status,e.priority,e.target_end_date::text AS target_end_date,
   (SELECT count(*)::int FROM assessments a WHERE a.workspace_id=e.workspace_id AND a.engagement_id=e.id) AS assessment_count,
   (SELECT count(*)::int FROM findings f WHERE f.workspace_id=e.workspace_id AND f.engagement_id=e.id AND f.status::text NOT IN ('closed','rejected')) AS finding_count,
   (SELECT count(*)::int FROM corrective_actions ca WHERE ca.workspace_id=e.workspace_id AND ca.engagement_id=e.id AND ca.status::text NOT IN ('verified','cancelled')) AS action_count
   FROM engagements e JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id
   WHERE e.workspace_id=$1 AND e.status::text<>'archived'
   ORDER BY CASE WHEN e.status::text='active' THEN 0 ELSE 1 END,e.target_end_date NULLS LAST,e.updated_at DESC LIMIT 12`,[ws.workspaceId]) as unknown as Promise<EngagementRow[]>,
  sql.query(`SELECT ca.id,ca.title,ca.status::text AS status,ca.due_date::text AS due_date,e.name AS engagement_name,c.name AS client_name,u.display_name AS owner_name
   FROM corrective_actions ca JOIN engagements e ON e.workspace_id=ca.workspace_id AND e.id=ca.engagement_id
   JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id LEFT JOIN app_users u ON u.id=ca.owner_id
   WHERE ca.workspace_id=$1 AND ca.due_date<CURRENT_DATE AND ca.status::text NOT IN ('verified','cancelled')
   ORDER BY ca.due_date ASC LIMIT 8`,[ws.workspaceId]) as unknown as Promise<ActionRow[]>,
  sql.query("SELECT status::text AS status,count(*)::int AS total FROM assessments WHERE workspace_id=$1 GROUP BY status::text ORDER BY status::text",[ws.workspaceId]) as unknown as Promise<StatusRow[]>,
  sql.query("SELECT classification,count(*)::int AS total FROM findings WHERE workspace_id=$1 GROUP BY classification ORDER BY total DESC",[ws.workspaceId]) as unknown as Promise<Array<{classification:string|null;total:number}>>
 ]);
 const reportable=await sql.query(`SELECT a.id,a.name,c.name AS client_name,e.name AS engagement_name,a.completed_at,
   (SELECT count(*)::int FROM record_releases rr WHERE rr.workspace_id=a.workspace_id AND rr.record_type='assessment_report' AND rr.record_id=a.id AND rr.revoked_at IS NULL) AS report_versions
   FROM assessments a JOIN engagements e ON e.workspace_id=a.workspace_id AND e.id=a.engagement_id
   JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id
   WHERE a.workspace_id=$1 AND a.status='completed'
   ORDER BY a.completed_at DESC NULLS LAST LIMIT 20`,[ws.workspaceId]) as Array<{id:string;name:string;client_name:string;engagement_name:string;completed_at:string|null;report_versions:number}>;
 const m=metricRows[0]??{clients:0,engagements:0,active_engagements:0,assessments:0,open_findings:0,open_actions:0,overdue_actions:0,evidence_records:0};
 const cards=[
  {label:"Clients",value:m.clients,icon:<BriefcaseBusiness size={18}/>},
  {label:"Active engagements",value:m.active_engagements,icon:<Activity size={18}/>},
  {label:"Assessments",value:m.assessments,icon:<ClipboardCheck size={18}/>},
  {label:"Open findings",value:m.open_findings,icon:<ShieldAlert size={18}/>},
  {label:"Open corrective actions",value:m.open_actions,icon:<CheckCircle2 size={18}/>},
  {label:"Overdue actions",value:m.overdue_actions,icon:<AlertTriangle size={18}/>},
  {label:"Evidence records",value:m.evidence_records,icon:<FileText size={18}/>},
 ];
 return <ModulePage>
  <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">NIKO CONSULT · PERFORMANCE</p><h1 className="mt-2 text-3xl font-bold text-slate-900">Reports & analytics</h1><p className="mt-2 max-w-2xl text-sm text-slate-500">A live operational summary of consulting engagements, assessments, findings, corrective actions and evidence in this workspace.</p></div><span className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">Live workspace data</span></div>
  <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{cards.map(card=><article key={card.label} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between text-slate-500"><span className="text-xs">{card.label}</span><span className="text-emerald-700">{card.icon}</span></div><p className="mt-3 text-3xl font-bold text-slate-900">{Number(card.value).toLocaleString()}</p></article>)}</section>
  <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
   <div className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-900">Engagement portfolio</h2><p className="mt-1 text-xs text-slate-500">{m.engagements} non-archived engagements · showing latest 12</p></div>
   {engagements.length?<div className="divide-y divide-slate-100">{engagements.map(e=><Link href={"/engagements/"+e.id} key={e.id} className="grid gap-2 px-5 py-4 hover:bg-slate-50 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm font-semibold text-slate-900">{e.name}</p><p className="mt-1 text-xs text-slate-500">{e.client_name} · {e.assessment_count} assessments · {e.finding_count} findings · {e.action_count} open actions</p></div><div className="flex items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-600">{e.status.replaceAll("_"," ")}</span><span className="text-xs text-slate-400">{e.target_end_date??"No target date"}</span></div></Link>)}</div>:<p className="p-8 text-sm text-slate-500">No engagements have been created in this workspace yet.</p>}</div>
   <div className="space-y-6">
    <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-slate-900">Assessment status</h2><div className="mt-4 space-y-3">{assessmentStatuses.length?assessmentStatuses.map(s=><div key={s.status} className="flex items-center justify-between text-sm"><span className="capitalize text-slate-600">{s.status.replaceAll("_"," ")}</span><strong className="text-slate-900">{s.total}</strong></div>):<p className="text-xs text-slate-500">No assessments recorded.</p>}</div><Link href="/assessments" className="mt-4 inline-block text-xs font-semibold text-emerald-700">Open assessments →</Link></section>
    <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-slate-900">Findings by classification</h2><div className="mt-4 space-y-3">{findingsByClass.length?findingsByClass.map(f=><div key={f.classification??"unclassified"} className="flex items-center justify-between text-sm"><span className="capitalize text-slate-600">{(f.classification??"Unclassified").replaceAll("_"," ")}</span><strong className="text-slate-900">{f.total}</strong></div>):<p className="text-xs text-slate-500">No findings recorded.</p>}</div><Link href="/actions" className="mt-4 inline-block text-xs font-semibold text-emerald-700">Open findings & actions →</Link></section>
   </div>
  </section>
  <section className="overflow-hidden rounded-xl border border-rose-200 bg-white"><div className="flex items-center justify-between border-b border-rose-100 bg-rose-50/60 px-5 py-4"><div><h2 className="font-bold text-slate-900">Overdue corrective actions</h2><p className="mt-1 text-xs text-slate-500">Open actions with a due date earlier than today</p></div><span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">{overdue.length} shown</span></div>{overdue.length?<div className="divide-y divide-slate-100">{overdue.map(a=><Link key={a.id} href={"/actions/"+a.id} className="grid gap-2 px-5 py-3 hover:bg-slate-50 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm font-semibold text-slate-800">{a.title}</p><p className="mt-1 text-xs text-slate-500">{a.client_name} · {a.engagement_name} · {a.owner_name??"Unassigned"}</p></div><span className="text-xs font-semibold text-rose-700">Due {a.due_date}</span></Link>)}</div>:<p className="p-6 text-sm text-slate-500">No overdue corrective actions. Good work keeping delivery on track.</p>}</section>
  <section className="overflow-hidden rounded-xl border border-purple-100 bg-white">
   <div className="border-b border-purple-100 px-5 py-4"><h2 className="font-bold text-slate-900">Client-ready assessment reports</h2><p className="mt-1 text-xs text-slate-500">Completed assessments available for controlled report release and PDF export.</p></div>
   {reportable.length?<div className="divide-y divide-slate-100">{reportable.map(a=><Link key={a.id} href={"/reports/"+a.id} className="grid gap-2 px-5 py-4 hover:bg-purple-50/40 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm font-semibold text-slate-900">{a.name}</p><p className="mt-1 text-xs text-slate-500">{a.client_name} · {a.engagement_name} · {a.completed_at?new Date(a.completed_at).toLocaleDateString():"Completed"}</p></div><span className="text-xs font-semibold text-purple-700">{a.report_versions? a.report_versions+" released version(s)":"Prepare report"} →</span></Link>)}</div>:<p className="p-6 text-sm text-slate-500">No completed assessments are ready for client report release yet.</p>}
  </section>
  <p className="text-xs text-slate-400">Operational analytics are separate from immutable client report releases. Released reports are snapshots of approved assessment content and do not constitute a certification decision.</p>
 </ModulePage>;
}
