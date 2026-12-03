import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createSite } from "../actions";

type Client = { id: string; name: string; legal_name: string | null; industry: string | null; country_code: string | null };
type Site = { id: string; name: string; site_code: string | null; address: string | null; region: string | null };

export default async function ClientDetailPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  const sql = getDb();
  const clients = await sql.query(
    "SELECT id, name, legal_name, industry, country_code FROM clients WHERE workspace_id = $1 AND id = $2 LIMIT 1",
    [workspace.workspaceId, clientId]
  ) as Client[];
  const client = clients[0];
  if (!client) notFound();
  const sites = await sql.query(
    "SELECT id, name, site_code, address, region FROM sites WHERE workspace_id = $1 AND client_id = $2 ORDER BY name",
    [workspace.workspaceId, clientId]
  ) as Site[];

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-8">
        <div className="text-xs text-slate-500"><Link href="/dashboard">Workspace</Link> / <Link href="/clients">Clients</Link> / <strong className="text-slate-800">{client.name}</strong></div>
        <Link href="/clients" className="text-xs font-semibold text-emerald-700">All clients</Link>
      </header>
      <main className="mx-auto max-w-6xl space-y-7 px-6 py-10">
        <Link href="/clients" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500"><ArrowLeft size={14} /> Back to clients</Link>
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">Client profile</div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{client.name}</h1>
          <p className="mt-2 text-sm text-slate-500">{[client.legal_name, client.industry, client.country_code].filter(Boolean).join(" · ") || "No additional profile details"}</p>
        </section>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Operational sites</h2><span className="text-xs text-slate-500">{sites.length} sites</span></div>
            {sites.length ? <div className="divide-y divide-slate-100">{sites.map(site => <div key={site.id} className="flex items-start gap-3 py-4"><div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><MapPin size={16} /></div><div><div className="text-sm font-semibold">{site.name}</div><div className="mt-1 text-xs text-slate-500">{[site.site_code, site.region, site.address].filter(Boolean).join(" · ") || "No site details"}</div></div></div>)}</div> : <div className="rounded-lg border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">No sites recorded for this client yet.</div>}
          </section>
          <section className="h-fit rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-1 font-bold">Add an operational site</h2><p className="mb-5 text-xs text-slate-500">Sites are scoped to this client and workspace.</p>
            <form action={createSite} className="space-y-3">
              <input type="hidden" name="client_id" value={client.id} />
              <label className="block text-xs font-semibold text-slate-700">Site name *<input required name="name" maxLength={160} placeholder="e.g. Lagos Processing Plant" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Site code<input name="site_code" maxLength={60} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Region / state<input name="region" maxLength={120} placeholder="e.g. Lagos State" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Address<textarea name="address" rows={3} maxLength={500} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800"><Plus size={15} /> Add site</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
