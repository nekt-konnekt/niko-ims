import Link from "next/link";
import { redirect } from "next/navigation";
import { BriefcaseBusiness, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createEngagement } from "./actions";

type Client = { id: string; name: string };
type Site = { id: string; client_id: string; name: string; site_code: string | null };
type Framework = { id: string; code: string; name: string; version_label: string };

export default async function EngagementsPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  const sql = getDb();
  const [clients, sites, frameworks, engagements] = await Promise.all([
    sql.query("SELECT id,name FROM clients WHERE workspace_id=$1 ORDER BY name",[workspace.workspaceId]).then(rows=>rows as Client[]),
    sql.query("SELECT id,client_id,name,site_code FROM sites WHERE workspace_id=$1 ORDER BY name",[workspace.workspaceId]).then(rows=>rows as Site[]),
    sql.query("SELECT fv.id,f.code,f.name,fv.version_label FROM frameworks f JOIN framework_versions fv ON fv.framework_id=f.id WHERE fv.is_active=true ORDER BY f.name",[ ]).then(rows=>rows as Framework[]),
    sql.query("SELECT e.id,e.name,e.reference_code,e.status,e.start_date,e.target_end_date,c.name AS client_name,count(es.site_id)::int AS site_count FROM engagements e JOIN clients c ON c.id=e.client_id AND c.workspace_id=e.workspace_id LEFT JOIN engagement_sites es ON es.engagement_id=e.id AND es.workspace_id=e.workspace_id WHERE e.workspace_id=$1 GROUP BY e.id,c.name ORDER BY e.created_at DESC",[workspace.workspaceId]).then(rows=>rows as Array<{id:string;name:string;reference_code:string|null;status:string;start_date:string|null;target_end_date:string|null;client_name:string;site_count:number}>),
  ]);

  return <div className="min-h-screen bg-[#f7f8fa]">
    <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-8">
      <div className="text-xs text-slate-500"><Link href="/dashboard">Workspace</Link> / <strong className="text-slate-800">Engagements</strong></div>
      <Link href="/clients" className="text-xs font-semibold text-emerald-700">Clients & sites</Link>
    </header>
    <main className="mx-auto max-w-7xl space-y-7 px-6 py-10">
      <div><div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">NIKO CONSULT · DELIVERY</div><h1 className="mt-2 text-3xl font-bold tracking-tight">Engagements</h1><p className="mt-2 text-sm text-slate-500">Set up consulting assignments, select operational sites and track delivery dates.</p></div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Engagement register</h2><span className="text-xs text-slate-500">{engagements.length} records</span></div>
          {engagements.length ? <div className="divide-y divide-slate-100">{engagements.map(e=><Link key={e.id} href={"/engagements/"+e.id} className="flex items-center justify-between gap-4 py-4 hover:bg-slate-50">
            <div className="flex min-w-0 items-center gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><BriefcaseBusiness size={18}/></div><div className="min-w-0"><div className="truncate text-sm font-semibold">{e.name}</div><div className="mt-1 text-xs text-slate-500">{e.client_name}{e.reference_code?" · "+e.reference_code:""} · {e.site_count} sites</div></div></div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold capitalize text-slate-600">{e.status.replace("_"," ")}</span>
          </Link>)}</div> : <div className="rounded-lg border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">No engagements have been created yet.</div>}
        </section>
        <section className="h-fit rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-1 font-bold">Create engagement</h2><p className="mb-5 text-xs text-slate-500">New engagements begin as drafts until the team is ready to start.</p>
          <form action={createEngagement} className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">Client *<select required name="client_id" id="engagement-client" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="">Select client</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="block text-xs font-semibold text-slate-700">Engagement name *<input required name="name" minLength={3} maxLength={180} placeholder="e.g. Integrated Management System Assessment" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal"/></label>
            <label className="block text-xs font-semibold text-slate-700">Reference code<input name="reference_code" maxLength={50} placeholder="e.g. NIKO-2026-001" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal"/></label>
            <div className="grid grid-cols-2 gap-3"><label className="block text-xs font-semibold text-slate-700">Start date<input type="date" name="start_date" className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-2.5 text-xs font-normal"/></label><label className="block text-xs font-semibold text-slate-700">Target completion<input type="date" name="target_end_date" className="mt-1.5 w-full rounded-lg border border-slate-200 px-2 py-2.5 text-xs font-normal"/></label></div>
            <div><div className="mb-2 text-xs font-semibold text-slate-700">Included sites</div><div className="max-h-36 space-y-2 overflow-auto rounded-lg border border-slate-200 p-3">{sites.length?sites.map(s=><label key={s.id} className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="site_ids" value={s.id} className="accent-emerald-700"/>{s.name}{s.site_code?" · "+s.site_code:""}</label>):<p className="text-xs text-slate-400">Add sites to a client first.</p>}</div></div>
            <div><div className="mb-2 text-xs font-semibold text-slate-700">Framework versions</div><div className="rounded-lg border border-slate-200 p-3">{frameworks.length?frameworks.map(f=><label key={f.id} className="mb-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="framework_version_ids" value={f.id} className="accent-emerald-700"/>{f.code} · {f.version_label}</label>):<p className="text-xs leading-5 text-amber-700">Framework versions have not been activated in the library yet. You can create the engagement now and attach frameworks once the licensed framework catalogue is configured.</p>}</div></div>
            <button disabled={!clients.length} className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"><Plus size={15}/> Create draft engagement</button>
            {!clients.length&&<p className="text-[11px] text-amber-700">Create a client before creating an engagement.</p>}
          </form>
        </section>
      </div>
    </main>
  </div>;
}
