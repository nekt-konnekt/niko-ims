import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import {
  Activity, ArrowRight, BookOpenCheck, BriefcaseBusiness, Building2,
  CalendarClock, CheckSquare, ClipboardCheck, FileText, MapPin, ShieldCheck, Users,
} from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

type Counts = {
  clients: number;
  engagements: number;
  sites: number;
  findings: number;
  actions: number;
  overdue: number;
};
type ActivityItem = { id: string; summary: string; event_type: string; created_at: string; engagement_name: string | null; client_name: string | null };
type DeadlineItem = { id: string; title: string; due_date: string; kind: string; engagement_name: string };

const emptyCounts: Counts = { clients: 0, engagements: 0, sites: 0, findings: 0, actions: 0, overdue: 0 };

export default async function DashboardPage() {
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  let workspace = null;
  let counts = { ...emptyCounts };
  let recentActivity: ActivityItem[] = [];
  let upcoming: DeadlineItem[] = [];

  if (hasClerkKey) {
    const session = await auth();
    if (!session.userId) redirect("/sign-in");
    workspace = await getCurrentWorkspace();

    if (workspace) {
      const sql = getDb();
      const [countRows, activityRows, deadlineRows] = await Promise.all([
        sql.query(
          `SELECT
            (SELECT count(*)::int FROM clients WHERE workspace_id = $1) AS clients,
            (SELECT count(*)::int FROM engagements WHERE workspace_id = $1 AND lower(status::text) = 'active') AS engagements,
            (SELECT count(*)::int FROM sites WHERE workspace_id = $1) AS sites,
            (SELECT count(*)::int FROM findings WHERE workspace_id = $1 AND lower(status::text) NOT IN ('closed', 'rejected')) AS findings,
            (SELECT count(*)::int FROM corrective_actions WHERE workspace_id = $1 AND lower(status::text) NOT IN ('verified', 'cancelled')) AS actions,
            (SELECT count(*)::int FROM (
              SELECT id, due_date FROM engagement_milestones WHERE workspace_id = $1 AND due_date < CURRENT_DATE AND completed_at IS NULL AND lower(status::text) NOT IN ('completed', 'cancelled')
              UNION ALL
              SELECT id, due_date FROM engagement_deliverables WHERE workspace_id = $1 AND due_date < CURRENT_DATE AND lower(status::text) NOT IN ('accepted', 'completed', 'cancelled')
              UNION ALL
              SELECT id, due_date FROM corrective_actions WHERE workspace_id = $1 AND due_date < CURRENT_DATE AND lower(status::text) NOT IN ('verified', 'cancelled')
            ) overdue_items) AS overdue`,
          [workspace.workspaceId]
        ),
        sql.query(
          `SELECT a.id, a.summary, a.event_type::text AS event_type, a.created_at,
                  e.name AS engagement_name, c.name AS client_name
           FROM engagement_activity a
           LEFT JOIN engagements e ON e.id = a.engagement_id AND e.workspace_id = a.workspace_id
           LEFT JOIN clients c ON c.id = e.client_id AND c.workspace_id = e.workspace_id
           WHERE a.workspace_id = $1
           ORDER BY a.created_at DESC LIMIT 6`,
          [workspace.workspaceId]
        ),
        sql.query(
          `SELECT id, title, due_date::text AS due_date, kind, engagement_name
           FROM (
             SELECT m.id, m.name AS title, m.due_date, 'Milestone' AS kind, e.name AS engagement_name
             FROM engagement_milestones m JOIN engagements e ON e.id = m.engagement_id AND e.workspace_id = m.workspace_id
             WHERE m.workspace_id = $1 AND m.due_date >= CURRENT_DATE AND m.completed_at IS NULL AND lower(m.status::text) NOT IN ('completed', 'cancelled')
             UNION ALL
             SELECT d.id, d.name, d.due_date, 'Deliverable', e.name
             FROM engagement_deliverables d JOIN engagements e ON e.id = d.engagement_id AND e.workspace_id = d.workspace_id
             WHERE d.workspace_id = $1 AND d.due_date >= CURRENT_DATE AND lower(d.status::text) NOT IN ('accepted', 'completed', 'cancelled')
             UNION ALL
             SELECT ca.id, ca.title, ca.due_date, 'Corrective action', e.name
             FROM corrective_actions ca JOIN engagements e ON e.id = ca.engagement_id AND e.workspace_id = ca.workspace_id
             WHERE ca.workspace_id = $1 AND ca.due_date >= CURRENT_DATE AND lower(ca.status::text) NOT IN ('verified', 'cancelled')
           ) due_items
           ORDER BY due_date ASC LIMIT 6`,
          [workspace.workspaceId]
        ),
      ]);
      const row = countRows[0] as Record<string, number> | undefined;
      if (row) counts = {
        clients: Number(row.clients ?? 0),
        engagements: Number(row.engagements ?? 0),
        sites: Number(row.sites ?? 0),
        findings: Number(row.findings ?? 0),
        actions: Number(row.actions ?? 0),
        overdue: Number(row.overdue ?? 0),
      };
      recentActivity = activityRows as ActivityItem[];
      upcoming = deadlineRows as DeadlineItem[];
    }
  }

  return (
    <section className="cms-overview">
      {!hasClerkKey && <div className="setup-banner"><strong>Authentication is not configured yet.</strong> Add your Clerk development keys to the deployment environment. Never commit keys to GitHub.</div>}
      {hasClerkKey && !workspace && <div className="setup-banner"><strong>No organisation selected.</strong> Sign in and select NIKO CONSULT from your workspace switcher. Your account must first be added as an organisation member.</div>}

      <div className="cms-page-heading">
        <div>
          <div className="cms-eyebrow">NIKO CONSULT · CONTROL CENTRE</div>
          <h1>Overview</h1>
          <p>Your consulting operations, delivery commitments and compliance activity in one place.</p>
        </div>
        <span className={workspace ? "cms-status connected" : "cms-status pending"}>{workspace ? "Workspace connected" : "Awaiting connection"}</span>
      </div>

      <div className="cms-section-heading"><div><h2>Business overview</h2><p>Live totals for the selected workspace</p></div><span>Source: Neon database</span></div>
      <div className="cms-metric-grid">
        <Metric icon={<Users size={18}/>} label="Clients" value={workspace ? counts.clients : null} note="Client organisations" tone="blue"/>
        <Metric icon={<BriefcaseBusiness size={18}/>} label="Active engagements" value={workspace ? counts.engagements : null} note="Currently in delivery" tone="green"/>
        <Metric icon={<MapPin size={18}/>} label="Operational sites" value={workspace ? counts.sites : null} note="Across client accounts" tone="violet"/>
        <Metric icon={<ClipboardCheck size={18}/>} label="Open findings" value={workspace ? counts.findings : null} note="Not closed or rejected" tone="amber"/>
      </div>

      <div className="cms-dashboard-grid">
        <section className="cms-card">
          <div className="cms-card-head"><div><h2>Continue your work</h2><p>Go directly to the main consulting workflows</p></div><span className="cms-card-count">QUICK ACCESS</span></div>
          <div className="cms-quick-grid">
            <QuickLink href="/clients" icon={<Users size={19}/>} title="Clients & CRM" description="Organisations, contacts and sites"/>
            <QuickLink href="/engagements" icon={<BriefcaseBusiness size={19}/>} title="Engagements" description="Scope, teams, milestones and delivery"/>
            <QuickLink href="/standards" icon={<BookOpenCheck size={19}/>} title="Standards library" description="Frameworks, editions and criteria"/>
            <QuickLink href="/assessments" icon={<ClipboardCheck size={19}/>} title="Assessments & audits" description="Assessment execution and findings"/>
            <QuickLink href="/evidence" icon={<FileText size={19}/>} title="Documents & evidence" description="Controlled records and evidence"/>
            <QuickLink href="/reports" icon={<Activity size={19}/>} title="Reports & analytics" description="Performance and delivery reporting"/>
          </div>
        </section>
        <section className="cms-card cms-connection-card">
          <div className="cms-card-head"><div><h2>Workspace</h2><p>Identity and access context</p></div><ShieldCheck size={19}/></div>
          <div className="cms-workspace-summary">
            <div className="cms-workspace-icon"><Building2 size={20}/></div>
            <div><strong>{workspace?.workspaceName ?? "NIKO CONSULT"}</strong><small>{workspace?.workspaceSlug ?? "Development workspace"}</small></div>
          </div>
          <div className="cms-info-row"><span>Connection</span><strong className={workspace ? "good" : "waiting"}>{workspace ? "Connected" : "Not connected"}</strong></div>
          <div className="cms-info-row"><span>Your workspace role</span><strong>{workspace?.role ?? "—"}</strong></div>
          <div className="cms-info-row"><span>Workspace type</span><strong>{workspace?.kind ?? "—"}</strong></div>
          <div className="cms-info-row"><span>Corrective actions open</span><strong>{workspace ? counts.actions : "—"}</strong></div>
          <div className="cms-info-row"><span>Overdue delivery items</span><strong className={counts.overdue ? "waiting" : "good"}>{workspace ? counts.overdue : "—"}</strong></div>
        </section>
      </div>

      <div className="cms-dashboard-grid">
        <section className="cms-card">
          <div className="cms-card-head"><div><h2>Upcoming delivery</h2><p>Milestones, deliverables and actions due next</p></div><CalendarClock size={19}/></div>
          {upcoming.length ? <div className="cms-dashboard-list">{upcoming.map(item => <div className="cms-dashboard-list-row" key={item.kind + item.id}>
            <span className="cms-list-marker"><CalendarClock size={15}/></span>
            <span className="cms-list-copy"><strong>{item.title}</strong><small>{item.engagement_name} · {item.kind}</small></span>
            <time>{formatDate(item.due_date)}</time>
          </div>)}</div> : <EmptyState text={workspace ? "No upcoming milestones or deliverables have been scheduled." : "Connect a workspace to see delivery commitments."}/>}
          <Link className="cms-card-link" href="/engagements">Open engagements <ArrowRight size={14}/></Link>
        </section>
        <section className="cms-card">
          <div className="cms-card-head"><div><h2>Recent activity</h2><p>Latest recorded engagement updates</p></div><Activity size={19}/></div>
          {recentActivity.length ? <div className="cms-dashboard-list">{recentActivity.map(item => <div className="cms-dashboard-list-row" key={item.id}>
            <span className="cms-list-marker"><Activity size={15}/></span>
            <span className="cms-list-copy"><strong>{item.summary}</strong><small>{item.client_name ? item.client_name + " · " : ""}{item.engagement_name ?? "Engagement"}</small></span>
            <time>{formatRelative(item.created_at)}</time>
          </div>)}</div> : <EmptyState text={workspace ? "No engagement activity has been recorded yet." : "Connect a workspace to see recent activity."}/>}
          <Link className="cms-card-link" href="/engagements">View engagement history <ArrowRight size={14}/></Link>
        </section>
      </div>

      <section className="cms-card cms-next-card">
        <div className="cms-card-head"><div><h2>Delivery attention</h2><p>Work that may need follow-up from the consulting team</p></div><CheckSquare size={19}/></div>
        <div className="cms-attention-grid">
          <div><span className="cms-attention-icon amber"><ClipboardCheck size={17}/></span><strong>{workspace ? counts.findings : "—"}</strong><small>Open findings</small></div>
          <div><span className="cms-attention-icon violet"><CheckSquare size={17}/></span><strong>{workspace ? counts.actions : "—"}</strong><small>Open corrective actions</small></div>
          <div><span className="cms-attention-icon blue"><CalendarClock size={17}/></span><strong>{workspace ? counts.overdue : "—"}</strong><small>Overdue delivery items</small></div>
        </div>
      </section>
      <footer className="cms-footer-note">NIKO CONSULT · Consulting Management System <span>Live workspace data</span></footer>
    </section>
  );
}

function Metric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: number | null; note: string; tone: string }) {
  return <article className="cms-metric-card"><span className={"cms-metric-icon " + tone}>{icon}</span><span className="cms-metric-label">{label}</span><strong>{value === null ? "—" : value.toLocaleString("en-NG")}</strong><small>{note}</small></article>;
}

function QuickLink({ href, icon, title, description }: { href: string; icon: React.ReactNode; title: string; description: string }) {
  return <Link href={href} className="cms-quick-link"><span className="cms-quick-icon">{icon}</span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={16}/></Link>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="cms-empty-state">{text}</div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
}

function formatRelative(value: string) {
  const date = new Date(value);
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000);
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(value);
}
