import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, Plus } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createClient } from "./actions";
import { ModuleCard, ModuleEmptyState, ModuleHeader, ModulePage } from "@/components/module-ui";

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

  return <ModulePage>
    <ModuleHeader eyebrow="NIKO CONSULT · CLIENT MANAGEMENT" title="Clients & sites"
      description="Manage client organisations, their contacts and the operational sites included in consulting engagements." />
    <div className="clients-layout">
      <ModuleCard title="Client register" meta={<span className="module-count">{rows.length} clients</span>}>
        {rows.length ? <div className="client-record-list">
          {rows.map(client => <Link key={client.id} href={"/clients/" + client.id} className="client-record">
            <span className="client-record-icon"><Building2 size={18}/></span>
            <span className="client-record-copy"><strong>{client.name}</strong><small>{[client.industry, client.country_code].filter(Boolean).join(" · ") || "Industry and country not specified"}</small></span>
            <span className="client-record-sites">{client.site_count} sites <ArrowRight size={15}/></span>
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
