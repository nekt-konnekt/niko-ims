import { ModulePage } from "@/components/module-ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

type ActionRow={id:string;title:string;status:string;due_date:string|null;finding_title:string;engagement_name:string;client_name:string;owner_name:string|null};
export default async function ActionsPage(){
 if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
 const ws=await getCurrentWorkspace(); if(!ws||ws.kind!=="internal") redirect("/dashboard");
 const sql=getDb();
 const rows=await sql.query("SELECT ca.id,ca.title,ca.status,ca.due_date::text,f.title AS finding_title,e.name AS engagement_name,c.name AS client_name,u.display_name AS owner_name FROM corrective_actions ca JOIN findings f ON f.workspace_id=ca.workspace_id AND f.id=ca.finding_id JOIN engagements e ON e.workspace_id=ca.workspace_id AND e.id=ca.engagement_id JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id LEFT JOIN app_users u ON u.id=ca.owner_id WHERE ca.workspace_id=$1 ORDER BY CASE WHEN ca.status IN ('verified','cancelled') THEN 1 ELSE 0 END,ca.due_date NULLS LAST,ca.created_at DESC",[ws.workspaceId]) as ActionRow[];
 const counts={open:rows.filter(x=>["open","in_progress","reopened"].includes(x.status)).length,verification:rows.filter(x=>x.status==="submitted_for_verification").length,verified:rows.filter(x=>x.status==="verified").length};
 return <ModulePage>
  <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">QUALITY & DELIVERY</p><h1 className="mt-2 text-3xl font-bold text-slate-900">Findings & corrective actions</h1><p className="mt-2 text-sm text-slate-500">Track issues, accountable owners, due dates and verification.</p></div><span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">Internal workspace</span></div>
  <div className="grid gap-3 sm:grid-cols-3">{[["Open actions",counts.open],["Awaiting verification",counts.verification],["Verified",counts.verified]].map(([label,value])=><div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-xs text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>)}</div>
  <section className="overflow-hidden rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Corrective action register</h2></div>
  {rows.length?<div className="divide-y divide-slate-100">{rows.map(row=><Link key={row.id} href={"/actions/"+row.id} className="grid gap-2 px-5 py-4 hover:bg-slate-50 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center"><div><p className="text-sm font-semibold text-slate-900">{row.title}</p><p className="mt-1 text-xs text-slate-500">{row.finding_title}</p></div><div><p className="text-xs text-slate-700">{row.client_name}</p><p className="text-xs text-slate-400">{row.engagement_name}</p></div><div><p className="text-xs text-slate-600">{row.owner_name??"Unassigned"}</p><p className="mt-1 text-xs text-slate-400">{row.due_date?new Date(row.due_date+"T00:00:00").toLocaleDateString():"No due date"}</p></div><span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600">{row.status.replaceAll("_"," ")}</span></Link>)}</div>:<div className="p-10 text-center"><p className="font-semibold text-slate-800">No corrective actions yet</p><p className="mt-2 text-sm text-slate-500">Create the first action from a finding in an assessment.</p><Link href="/assessments" className="mt-4 inline-flex rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white">Open assessments</Link></div>}
  </section>
 </ModulePage>;
}
