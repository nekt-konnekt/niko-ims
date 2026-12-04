import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { WorkspaceAppShell } from "@/components/workspace-app-shell";
import { Activity, ArrowRight, BookOpenCheck, Building2, BriefcaseBusiness, CheckSquare, ClipboardCheck, FileText, MapPin, ShieldCheck, Users } from "lucide-react";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: Gauge, active: true },
  { label: "Clients & Sites", href: "/clients", icon: Users },
  { label: "Engagements", href: "/engagements", icon: FolderKanban },
  { label: "Standards Library", href: "/standards", icon: BookOpenCheck },
  { label: "Assessments", href: "/assessments", icon: ClipboardCheck },
  { label: "Evidence", href: "#evidence", icon: FileText },
  { label: "Findings & Actions", href: "#findings", icon: ShieldCheck },
  { label: "Reports", href: "#reports", icon: Activity },
];

export default async function DashboardPage() {
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  let workspace = null;
  let counts = { engagements: 0, sites: 0, findings: 0, actions: 0 };

  if (hasClerkKey) {
    const session = await auth();
    if (!session.userId) redirect('/sign-in');
    workspace = await getCurrentWorkspace();

    if (workspace) {
      const sql = getDb();
      const result = await sql.query(
        "SELECT " +
          "(SELECT count(*)::int FROM engagements WHERE workspace_id = $1 AND status = 'active') AS engagements, " +
          "(SELECT count(*)::int FROM sites WHERE workspace_id = $1) AS sites, " +
          "(SELECT count(*)::int FROM findings WHERE workspace_id = $1 AND status NOT IN ('closed', 'rejected')) AS findings, " +
          "(SELECT count(*)::int FROM corrective_actions WHERE workspace_id = $1 AND status NOT IN ('verified', 'cancelled')) AS actions",
        [workspace.workspaceId]
      );
      const row = result[0] as Record<string, number> | undefined;
      if (row) counts = {
        engagements: Number(row.engagements),
        sites: Number(row.sites),
        findings: Number(row.findings),
        actions: Number(row.actions),
      };
    }
  }

  return (
    <WorkspaceAppShell clerkEnabled={hasClerkKey}>
      <section className="cms-overview">
        {!hasClerkKey && <div className="setup-banner"><strong>Authentication is not configured yet.</strong> Add your Clerk development keys to <code>.env.local</code>. Never commit keys to GitHub.</div>}
        {hasClerkKey && !workspace && <div className="setup-banner"><strong>No organisation selected.</strong> Sign in and select NIKO CONSULT from your workspace switcher. Your account must first be added as an organisation member.</div>}
        <div className="cms-page-heading">
          <div>
            <div className="cms-eyebrow">NIKO CONSULT · CONTROL CENTRE</div>
            <h1>Overview</h1>
            <p>One workspace for managing clients, engagements, assessments and consulting delivery.</p>
          </div>
          <span className={workspace ? "cms-status connected" : "cms-status pending"}>{workspace ? "Workspace connected" : "Awaiting connection"}</span>
        </div>

        <div className="cms-section-heading"><div><h2>Business overview</h2><p>Live operational indicators from your workspace</p></div><span>Updated from Neon</span></div>
        <div className="cms-metric-grid">
          <Metric icon={<Users size={18}/>} label="Active clients" value="—" note="Client register" tone="blue"/>
          <Metric icon={<BriefcaseBusiness size={18}/>} label="Active engagements" value={workspace ? String(counts.engagements) : "—"} note="Consulting assignments" tone="green"/>
          <Metric icon={<MapPin size={18}/>} label="Operational sites" value={workspace ? String(counts.sites) : "—"} note="Across client accounts" tone="violet"/>
          <Metric icon={<ClipboardCheck size={18}/>} label="Open findings" value={workspace ? String(counts.findings) : "—"} note="Require review or action" tone="amber"/>
        </div>

        <div className="cms-dashboard-grid">
          <section className="cms-card">
            <div className="cms-card-head"><div><h2>Continue your work</h2><p>Quick access to the main consulting workflows</p></div><span className="cms-card-count">CORE MODULES</span></div>
            <div className="cms-quick-grid">
              <QuickLink href="/clients" icon={<Users size={19}/>} title="Clients & CRM" description="Organisations, contacts and sites"/>
              <QuickLink href="/engagements" icon={<BriefcaseBusiness size={19}/>} title="Engagements" description="Scope, delivery teams and milestones"/>
              <QuickLink href="/standards" icon={<BookOpenCheck size={19}/>} title="Standards library" description="Frameworks, editions and criteria"/>
              <QuickLink href="/assessments" icon={<ClipboardCheck size={19}/>} title="Assessments & audits" description="Assessment execution and findings"/>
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
          </section>
        </div>

        <section className="cms-card cms-next-card">
          <div className="cms-card-head"><div><h2>Delivery attention</h2><p>Items that may need follow-up from the consulting team</p></div><Activity size={19}/></div>
          <div className="cms-attention-grid">
            <div><span className="cms-attention-icon amber"><ClipboardCheck size={17}/></span><strong>{workspace ? String(counts.findings) : "—"}</strong><small>Open findings</small></div>
            <div><span className="cms-attention-icon violet"><CheckSquare size={17}/></span><strong>{workspace ? String(counts.actions) : "—"}</strong><small>Corrective actions in progress</small></div>
            <div><span className="cms-attention-icon blue"><FileText size={17}/></span><strong>—</strong><small>Reports awaiting release</small></div>
          </div>
        </section>
        <footer className="cms-footer-note">NIKO CONSULT · Consulting Management System <span>Development workspace</span></footer>
      </section>
    </WorkspaceAppShell>
  );
}

function Metric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <article className="cms-metric-card"><span className={"cms-metric-icon " + tone}>{icon}</span><span className="cms-metric-label">{label}</span><strong>{value}</strong><small>{note}</small></article>;
}

function QuickLink({ href, icon, title, description }: { href: string; icon: React.ReactNode; title: string; description: string }) {
  return <Link href={href} className="cms-quick-link"><span className="cms-quick-icon">{icon}</span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={16}/></Link>;
}
