import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createSite, createClientContact, createClientActivity } from "../actions";

type Client = { id: string; name: string; legal_name: string | null; industry: string | null; country_code: string | null };
type Site = { id: string; name: string; site_code: string | null; address: string | null; region: string | null };
type Contact = { id: string; first_name: string; last_name: string | null; job_title: string | null; email: string | null; phone: string | null; is_primary: boolean };
type Activity = { id: string; activity_type: string; subject: string; details: string | null; occurred_at: string; follow_up_at: string | null; contact_name: string | null };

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
  const contacts = await sql.query(
    "SELECT id, first_name, last_name, job_title, email, phone, is_primary FROM client_contacts WHERE workspace_id = $1 AND client_id = $2 AND is_active = true ORDER BY is_primary DESC, first_name, last_name",
    [workspace.workspaceId, clientId]
  ) as Contact[];
  const activities = await sql.query(
    "SELECT a.id, a.activity_type, a.subject, a.details, a.occurred_at::text, a.follow_up_at::text, " +
    "CASE WHEN cc.id IS NULL THEN NULL ELSE concat_ws(' ', cc.first_name, cc.last_name) END AS contact_name " +
    "FROM client_activities a LEFT JOIN client_contacts cc ON cc.workspace_id = a.workspace_id AND cc.id = a.contact_id " +
    "WHERE a.workspace_id = $1 AND a.client_id = $2 ORDER BY a.occurred_at DESC LIMIT 30",
    [workspace.workspaceId, clientId]
  ) as Activity[];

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
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Client contacts</h2><span className="text-xs text-slate-500">{contacts.length} active</span></div>
            {contacts.length ? <div className="mb-5 divide-y divide-slate-100">{contacts.map(contact => <div key={contact.id} className="py-3">
              <div className="flex items-center gap-2 text-sm font-semibold">{[contact.first_name, contact.last_name].filter(Boolean).join(" ")}{contact.is_primary ? <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Primary</span> : null}</div>
              <div className="mt-1 text-xs text-slate-500">{[contact.job_title, contact.email, contact.phone].filter(Boolean).join(" · ") || "No contact details"}</div>
            </div>)}</div> : <p className="mb-5 text-sm text-slate-500">No contacts have been added yet.</p>}
            <h3 className="mb-3 text-sm font-bold">Add contact</h3>
            <form action={createClientContact} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="client_id" value={client.id} />
              <label className="text-xs font-semibold text-slate-700">First name *<input required name="first_name" maxLength={100} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="text-xs font-semibold text-slate-700">Last name<input name="last_name" maxLength={100} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="text-xs font-semibold text-slate-700">Job title<input name="job_title" maxLength={120} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="text-xs font-semibold text-slate-700">Email<input name="email" type="email" maxLength={254} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="text-xs font-semibold text-slate-700">Phone<input name="phone" maxLength={40} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="flex items-center gap-2 self-end text-xs font-medium text-slate-700"><input type="checkbox" name="is_primary" /> Primary contact</label>
              <button className="rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white sm:col-span-2">Save contact</button>
            </form>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Relationship activity</h2><span className="text-xs text-slate-500">Latest {activities.length}</span></div>
            {activities.length ? <div className="mb-5 max-h-80 space-y-4 overflow-y-auto">{activities.map(activity => <div key={activity.id} className="border-l-2 border-emerald-200 pl-3">
              <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-bold capitalize text-slate-800">{activity.activity_type.replace("_", " ")}</span><span className="text-slate-400">{new Date(activity.occurred_at).toLocaleString()}</span></div>
              <div className="mt-1 text-sm font-semibold">{activity.subject}</div>
              {activity.contact_name ? <div className="mt-1 text-xs text-slate-500">With {activity.contact_name}</div> : null}
              {activity.details ? <p className="mt-1 whitespace-pre-wrap text-xs text-slate-600">{activity.details}</p> : null}
              {activity.follow_up_at ? <div className="mt-2 text-xs font-medium text-amber-700">Follow-up: {new Date(activity.follow_up_at).toLocaleString()}</div> : null}
            </div>)}</div> : <p className="mb-5 text-sm text-slate-500">No relationship activity recorded yet.</p>}
            <h3 className="mb-3 text-sm font-bold">Log an interaction</h3>
            <form action={createClientActivity} className="space-y-3">
              <input type="hidden" name="client_id" value={client.id} />
              <label className="block text-xs font-semibold text-slate-700">Activity type<select name="activity_type" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option><option value="site_visit">Site visit</option><option value="note">Note</option><option value="follow_up">Follow-up</option></select></label>
              <label className="block text-xs font-semibold text-slate-700">Contact (optional)<select name="contact_id" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal"><option value="">No specific contact</option>{contacts.map(contact => <option key={contact.id} value={contact.id}>{[contact.first_name, contact.last_name].filter(Boolean).join(" ")}</option>)}</select></label>
              <label className="block text-xs font-semibold text-slate-700">Subject *<input required name="subject" maxLength={180} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="block text-xs font-semibold text-slate-700">Details<textarea name="details" maxLength={4000} rows={3} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <label className="block text-xs font-semibold text-slate-700">Follow-up date (optional)<input name="follow_up_at" type="datetime-local" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal" /></label>
              <button className="w-full rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white">Save activity</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
