import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, MapPin, Plus, Building2, BriefcaseBusiness, Users, CalendarDays, Layers3, Activity, Mail, Phone, ExternalLink } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createSite, createClientContact, createClientActivity } from "../actions";
import { ModuleCard, ModuleHeader, ModulePage } from "@/components/module-ui";

type Client = { id: string; name: string; legal_name: string | null; industry: string | null; country_code: string | null };
type Site = { id: string; name: string; site_code: string | null; address: string | null; region: string | null };
type Contact = { id: string; first_name: string; last_name: string | null; job_title: string | null; email: string | null; phone: string | null; is_primary: boolean };
type ActivityRow = { id: string; activity_type: string; subject: string; details: string | null; occurred_at: string; follow_up_at: string | null; contact_name: string | null };
type Engagement = { id: string; name: string; reference_code: string | null; status: string; start_date: string | null; target_end_date: string | null; priority: string | null; framework_names: string | null };

export default async function ClientDetailPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/dashboard");
  const sql = getDb();
  const [clientRows, siteRows, contactRows, activityRows, engagementRows] = await Promise.all([
    sql.query("SELECT id, name, legal_name, industry, country_code FROM clients WHERE workspace_id = $1 AND id = $2 LIMIT 1", [workspace.workspaceId, clientId]),
    sql.query("SELECT id, name, site_code, address, region FROM sites WHERE workspace_id = $1 AND client_id = $2 ORDER BY name", [workspace.workspaceId, clientId]),
    sql.query("SELECT id, first_name, last_name, job_title, email, phone, is_primary FROM client_contacts WHERE workspace_id = $1 AND client_id = $2 AND is_active = true ORDER BY is_primary DESC, first_name, last_name", [workspace.workspaceId, clientId]),
    sql.query(
      "SELECT a.id, a.activity_type, a.subject, a.details, a.occurred_at::text, a.follow_up_at::text, " +
      "CASE WHEN cc.id IS NULL THEN NULL ELSE concat_ws(' ', cc.first_name, cc.last_name) END AS contact_name " +
      "FROM client_activities a LEFT JOIN client_contacts cc ON cc.workspace_id = a.workspace_id AND cc.id = a.contact_id " +
      "WHERE a.workspace_id = $1 AND a.client_id = $2 ORDER BY a.occurred_at DESC LIMIT 30",
      [workspace.workspaceId, clientId]
    ),
    sql.query(
      "SELECT e.id, e.name, e.reference_code, e.status::text AS status, e.start_date::text, e.target_end_date::text, e.priority, " +
      "string_agg(DISTINCT f.code || ' · ' || f.name, ', ' ORDER BY f.code || ' · ' || f.name) AS framework_names " +
      "FROM engagements e LEFT JOIN engagement_frameworks ef ON ef.workspace_id = e.workspace_id AND ef.engagement_id = e.id " +
      "LEFT JOIN framework_versions fv ON fv.id = ef.framework_version_id " +
      "LEFT JOIN frameworks f ON f.id = fv.framework_id " +
      "WHERE e.workspace_id = $1 AND e.client_id = $2 GROUP BY e.id ORDER BY e.created_at DESC",
      [workspace.workspaceId, clientId]
    )
  ]);
  const client = (clientRows as unknown as Client[])[0];
  if (!client) notFound();
  const sites = siteRows as unknown as Site[];
  const contacts = contactRows as unknown as Contact[];
  const activities = activityRows as unknown as ActivityRow[];
  const engagements = engagementRows as unknown as Engagement[];
  const activeEngagements = engagements.filter(e => e.status.toLowerCase() === "active").length;

  return <ModulePage>
    <div className="client-detail-breadcrumb"><Link href="/clients"><ArrowLeft size={14}/> Clients</Link><span>/</span><strong>{client.name}</strong></div>
    <ModuleHeader eyebrow="CLIENT MANAGEMENT · PROFILE" title={client.name}
      description={[client.legal_name, client.industry, client.country_code].filter(Boolean).join(" · ") || "Client organisation profile and consulting relationship."}
      action={<Link href="/engagements" className="module-primary-action"><BriefcaseBusiness size={15}/> Engagements <ArrowRight size={14}/></Link>} />
    <div className="client-detail-metrics">
      <Metric icon={<BriefcaseBusiness size={18}/>} value={engagements.length} label="Engagements"/>
      <Metric icon={<Activity size={18}/>} value={activeEngagements} label="Active engagements"/>
      <Metric icon={<MapPin size={18}/>} value={sites.length} label="Operational sites"/>
      <Metric icon={<Users size={18}/>} value={contacts.length} label="Active contacts"/>
    </div>
    <section className="client-engagement-panel">
      <div className="client-panel-heading"><div><span className="module-eyebrow">CONSULTING DELIVERY</span><h2>Engagement portfolio</h2><p>Projects and certification programmes delivered for this client.</p></div><span className="client-panel-count">{engagements.length} total</span></div>
      {engagements.length ? <div className="client-engagement-list">{engagements.map(e => <Link href={"/engagements/" + e.id} key={e.id} className="client-engagement-row">
        <span className="client-engagement-icon"><BriefcaseBusiness size={18}/></span>
        <span className="client-engagement-main"><strong>{e.name}</strong><small>{e.reference_code || "No reference"} · {e.priority || "Standard priority"}</small><span className="client-framework-tags">{e.framework_names ? e.framework_names.split(", ").map(name => <i key={name}>{name}</i>) : <i>Frameworks not assigned</i>}</span></span>
        <span className={"client-engagement-status " + (e.status.toLowerCase() === "active" ? "is-active" : "")}>{e.status.replaceAll("_", " ")}</span>
        <span className="client-engagement-date"><CalendarDays size={13}/>{e.target_end_date ? new Date(e.target_end_date + "T00:00:00").toLocaleDateString() : "No target date"}</span>
        <ArrowRight size={16} className="client-engagement-arrow"/>
      </Link>)}</div> : <div className="client-detail-empty"><BriefcaseBusiness size={22}/><strong>No engagements yet</strong><p>Create a consulting engagement to connect standards, sites, consultants and delivery milestones to this client.</p><Link href="/engagements">Open engagement register <ArrowRight size={14}/></Link></div>}
    </section>
    <div className="client-detail-columns">
      <div className="client-detail-stack">
        <ModuleCard title="Operational sites" meta={<span className="module-count">{sites.length} sites</span>}>
          {sites.length ? <div className="client-detail-list">{sites.map(site => <div key={site.id} className="client-detail-list-row"><span className="client-detail-list-icon"><MapPin size={16}/></span><span><strong>{site.name}</strong><small>{[site.site_code, site.region, site.address].filter(Boolean).join(" · ") || "No site details"}</small></span></div>)}</div> : <p className="client-detail-muted">No operational sites recorded yet.</p>}
          <details className="client-inline-form"><summary><Plus size={15}/> Add operational site</summary><form action={createSite}>
            <input type="hidden" name="client_id" value={client.id}/>
            <label>Site name *<input required name="name" maxLength={160} placeholder="e.g. Lagos Processing Plant"/></label>
            <label>Site code<input name="site_code" maxLength={60}/></label>
            <label>Region / state<input name="region" maxLength={120} placeholder="e.g. Lagos State"/></label>
            <label>Address<textarea name="address" rows={2} maxLength={500}/></label>
            <button type="submit"><Plus size={14}/> Save site</button>
          </form></details>
        </ModuleCard>
        <ModuleCard title="Client contacts" meta={<span className="module-count">{contacts.length} active</span>}>
          {contacts.length ? <div className="client-detail-list">{contacts.map(contact => <div key={contact.id} className="client-detail-list-row client-contact-row"><span className="client-contact-avatar">{contact.first_name.slice(0,1).toUpperCase()}</span><span><strong>{[contact.first_name, contact.last_name].filter(Boolean).join(" ")} {contact.is_primary ? <i className="client-primary-tag">Primary</i> : null}</strong><small>{contact.job_title || "Contact"}</small><small className="client-contact-links">{contact.email ? <span><Mail size={11}/>{contact.email}</span> : null}{contact.phone ? <span><Phone size={11}/>{contact.phone}</span> : null}</small></span></div>)}</div> : <p className="client-detail-muted">No contacts have been added yet.</p>}
          <details className="client-inline-form"><summary><Plus size={15}/> Add contact</summary><form action={createClientContact}>
            <input type="hidden" name="client_id" value={client.id}/>
            <label>First name *<input required name="first_name" maxLength={100}/></label>
            <label>Last name<input name="last_name" maxLength={100}/></label>
            <label>Job title<input name="job_title" maxLength={120}/></label>
            <label>Email<input name="email" type="email" maxLength={254}/></label>
            <label>Phone<input name="phone" maxLength={40}/></label>
            <label className="client-checkbox-label"><input type="checkbox" name="is_primary"/> Primary contact</label>
            <button type="submit">Save contact</button>
          </form></details>
        </ModuleCard>
      </div>
      <ModuleCard title="Relationship activity" meta={<span className="module-count">Latest {activities.length}</span>}>
        {activities.length ? <div className="client-activity-list">{activities.map(a => <article key={a.id} className="client-activity-item"><span className="client-activity-dot"/><div><div className="client-activity-meta"><strong>{a.activity_type.replaceAll("_", " ")}</strong><time>{new Date(a.occurred_at).toLocaleString()}</time></div><h3>{a.subject}</h3>{a.contact_name ? <small>With {a.contact_name}</small> : null}{a.details ? <p>{a.details}</p> : null}{a.follow_up_at ? <em>Follow-up: {new Date(a.follow_up_at).toLocaleString()}</em> : null}</div></article>)}</div> : <p className="client-detail-muted">No relationship activity recorded yet.</p>}
        <details className="client-inline-form"><summary><Plus size={15}/> Log an interaction</summary><form action={createClientActivity}>
          <input type="hidden" name="client_id" value={client.id}/>
          <label>Activity type<select name="activity_type"><option value="call">Call</option><option value="email">Email</option><option value="meeting">Meeting</option><option value="site_visit">Site visit</option><option value="note">Note</option><option value="follow_up">Follow-up</option></select></label>
          <label>Contact<select name="contact_id"><option value="">No specific contact</option>{contacts.map(c => <option key={c.id} value={c.id}>{[c.first_name,c.last_name].filter(Boolean).join(" ")}</option>)}</select></label>
          <label>Subject *<input required name="subject" maxLength={180}/></label>
          <label>Details<textarea name="details" rows={3} maxLength={4000}/></label>
          <label>Follow-up date<input name="follow_up_at" type="datetime-local"/></label>
          <button type="submit">Save activity</button>
        </form></details>
      </ModuleCard>
    </div>
  </ModulePage>;
}

function Metric({icon,value,label}:{icon:React.ReactNode;value:number;label:string}) {
  return <article className="client-detail-metric"><span>{icon}</span><strong>{value.toLocaleString("en-NG")}</strong><small>{label}</small></article>;
}
