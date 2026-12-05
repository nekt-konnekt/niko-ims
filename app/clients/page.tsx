import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, BriefcaseBusiness, MapPin, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createClient } from "./actions";
import { ModuleCard, ModuleEmptyState, ModuleHeader, ModulePage } from "@/components/module-ui";

type ClientRow = { id: string; name: string; legal_name: string | null; industry: string | null; country_code: string | null; site_count: number; engagement_count: number; active_engagement_count: number };
type Summary = { clients: number; sites: number; engagements: number; active_engagements: number };

export default async function ClientsPage({ searchParams }: { searchParams?: Promise<{ error?: string; created?: string }> }) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const params = searchParams ? await searchParams : {};\n  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  const sql = getDb();
  const [rows, summaryRows] = await Promise.all([
    sql.query(
      "SELECT c.id, c.name, c.legal_name, c.industry, c.country_code, count(DISTINCT s.id)::int AS site_count, " +
      "count(DISTINCT e.id)::int AS engagement_count, " +
      "count(DISTINCT e.id) FILTER (WHERE lower(e.status::text) = 'active')::int AS active_engagement_count " +
      "FROM clients c LEFT JOIN sites s ON s.workspace_id = c.workspace_id AND s.client_id = c.id " +
      "LEFT JOIN engagements e ON e.workspace_id = c.workspace_id AND e.client_id = c.id " +
      "WHERE c.workspace_id = $1 GROUP BY c.id ORDER BY c.name",
      [workspace.workspaceId]
    ),
    sql.query(
      "SELECT count(DISTINCT c.id)::int AS clients, count(DISTINCT s.id)::int AS sites, " +
      "count(DISTINCT e.id)::int AS engagements, " +
      "count(DISTINCT e.id) FILTER (WHERE lower(e.status::text) = 'active')::int AS active_engagements " +
      "FROM clients c LEFT JOIN sites s ON s.workspace_id = c.workspace_id AND s.client_id = c.id " +
      "LEFT JOIN engagements e ON e.workspace_id = c.workspace_id AND e.client_id = c.id WHERE c.workspace_id = $1",
      [workspace.workspaceId]
    )
  ]);
  const clientRows = rows as unknown as ClientRow[];
  const summary = (summaryRows[0] ?? { clients: 0, sites: 0, engagements: 0, active_engagements: 0 }) as Summary;

  return <ModulePage>
    <ModuleHeader eyebrow="NIKO CONSULT · CLIENT MANAGEMENT" title="Clients & sites"
      description="Manage client organisations, their contacts and the operational sites included in consulting engagements." />
    <div className="client-summary-grid" aria-label="Client portfolio summary">
      <SummaryCard icon={<Building2 size={18}/>} value={summary.clients} label="Client organisations"/>
      <SummaryCard icon={<MapPin size={18}/>} value={summary.sites} label="Operational sites"/>
      <SummaryCard icon={<BriefcaseBusiness size={18}/>} value={summary.engagements} label="Total engagements"/>
      <SummaryCard icon={<BriefcaseBusiness size={18}/>} value={summary.active_engagements} label="Active engagements"/>
    </div>
    <div className="clients-layout">
      <ModuleCard title="Client register" meta={<span className="module-count">{rows.length} clients</span>}>
        {clientRows.length ? <div className="client-record-list">
          {clientRows.map(client => <Link key={client.id} href={"/clients/" + client.id} className="client-record">
            <span className="client-record-icon"><Building2 size={18}/></span>
            <span className="client-record-copy"><strong>{client.name}</strong>
              <small>{[client.industry, client.country_code].filter(Boolean).join(" · ") || "Industry and country not specified"}</small>
              <span className="client-record-meta"><span><b>{client.site_count}</b> sites</span><span><b>{client.engagement_count}</b> engagements</span><span><b>{client.active_engagement_count}</b> active</span></span>
            </span>
            <span className="client-record-sites">View client <ArrowRight size={15}/></span>
          </Link>)}
        </div> : <ModuleEmptyState title="No clients yet" description="Add your first client organisation to start managing consulting relationships and operational sites." />}
      </ModuleCard>
      <ModuleCard title="Add a client" className="client-create-card">
        <p className="client-form-intro">Create a client record within the current workspace.</p>
        <form action={createClient} className="client-form">
          <label>Client name *<input required name="name" maxLength={160} placeholder="e.g. Wilmar International"/></label>
          <label>Legal name<input name="legal_name" maxLength={200}/></label>
          <label>Industry<input name="industry" maxLength={120} placeholder="e.g. Agribusiness"/></label>
          <label>Country code<input name="country_code" minLength={2} maxLength={2} placeholder="NG"/></label>
          <button type="submit"><Plus size={16}/> Create client</button>
        </form>
      </ModuleCard>
    </div>
  </ModulePage>;
}

function SummaryCard({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return <article className="client-summary-card"><span className="client-summary-icon">{icon}</span><span className="client-summary-copy"><strong>{Number(value).toLocaleString("en-NG")}</strong><small>{label}</small></span></article>;
}
