import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, MapPin, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createClient } from "./actions";

type ClientRow = { id: string; name: string; legal_name: string | null; industry: string | null; country_code: string | null; site_count: number };

export default async function ClientsPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  const sql = getDb();
  const rows = await sql.query(
    "SELECT c.id, c.name, c.legal_name, c.industry, c.country_code, count(s.id)::int AS site_count " +
    "FROM clients c LEFT JOIN sites s ON s.workspace_id = c.workspace_id AND s.client_id = c.id " +
    "WHERE c.workspace_id = $1 GROUP BY c.id ORDER BY c.name",
    [workspace.workspaceId]
  ) as ClientRow[];

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <header className="flex h-[72px] items-center justify-between border-b border-[#e5e9e6] bg-white px-8">
        <div className="text-xs text-slate-500"><Link href="/dashboard">Workspace</Link> / <strong className="text-slate-800">Clients & sites</strong></div>
        <Link href="/dashboard" className="text-xs font-semibold text-emerald-700">Back to overview</Link>
      </header>
      <main className="mx-auto max-w-6xl space-y-7 px-6 py-10">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">Workspace management</div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Clients & sites</h1>
          <p className="mt-2 text-sm text-slate-500">Manage the organisations NIKO CONSULT works with and the operational sites included in each engagement.</p>
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Client register</h2><span className="text-xs text-slate-500">{rows.length} clients</span>
            </div>
            {rows.length ? <div className="divide-y divide-slate-100">
              {rows.map((client) => <Link key={client.id} href={"/clients/" + client.id} className="flex items-center justify-between gap-4 py-4 hover:bg-slate-50">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Building2 size={18} /></div>
                  <div className="min-w-0"><div className="truncate text-sm font-semibold">{client.name}</div><div className="mt-1 text-xs text-slate-500">{[client.industry, client.country_code].filter(Boolean).join(" · ") || "Industry and country not specified"}</div></div>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500"><span>{client.site_count} sites</span><ArrowRight size={15} /></div>
              </Link>)}
            </div> : <div className="rounded-lg border border-dashed border-slate-200 px-5 py-10 text-center text-sm text-slate-500">No clients have been added to this workspace yet.</div>}
          </section>
          <section className="h-fit rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-1 font-bold">Add a client</h2><p className="mb-5 text-xs text-slate-500">Create a client record within the current workspace.</p>
            <form action={createClient} className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700">Client name *<input required name="name" maxLength={160} placeholder="e.g. Wilmar International" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Legal name<input name="legal_name" maxLength={200} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Industry<input name="industry" maxLength={120} placeholder="e.g. Agribusiness" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-emerald-600" /></label>
              <label className="block text-xs font-semibold text-slate-700">Country code<input name="country_code" minLength={2} maxLength={2} placeholder="NG" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm uppercase font-normal outline-none focus:border-emerald-600" /></label>
              <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800"><Plus size={15} /> Create client</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
