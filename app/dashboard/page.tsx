import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { Activity, BookOpenCheck, ClipboardCheck, FileText, FolderKanban, Gauge, ShieldCheck, Users } from "lucide-react";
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
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div className="brand-copy">
            <div className="brand-name">NIKO CMS</div>
            <div className="brand-sub">CONSULTING MANAGEMENT SYSTEM</div>
          </div>
        </div>
        <div>
          <div className="nav-label">WORKSPACE</div>
          <nav className="nav-list">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link className={item.active ? "nav-item active" : "nav-item"} href={item.href} key={item.label}>
                  <Icon size={16} strokeWidth={1.8} />
                  <span className="nav-text">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="sidebar-bottom">
          NIKO CONSULT<br />
          Consulting Management System<br />
          Development workspace · v0.2
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="crumb">Workspace&nbsp; / &nbsp;<strong>Overview</strong></div>
          <div className="topbar-right">
            <span className="workspace-pill">{workspace?.workspaceName ?? "No organisation selected"}</span>
            {hasClerkKey ? <UserButton /> : <span className="text-xs text-slate-500">Development preview</span>}
          </div>
        </header>
        <section className="content">
          {!hasClerkKey && (
            <div className="setup-banner">
              <strong>Authentication is not configured yet.</strong> Add your Clerk development keys to <code>.env.local</code>. Never commit keys to GitHub.
            </div>
          )}
          {hasClerkKey && !workspace && (
            <div className="setup-banner">
              <strong>No organisation selected.</strong> Sign in and select NIKO CONSULT from your Clerk profile menu. Your account must first be added as an organisation member.
            </div>
          )}
          <div className="page-heading">
            <div>
              <div className="eyebrow">NIKO CONSULT · CONTROL CENTRE</div>
              <h1>Consulting overview</h1>
              <p className="page-description">Manage client relationships, consulting engagements, assessments and delivery operations from one workspace.</p>
            </div>
          </div>
          <div className="stats-grid">
            <Stat label="Active engagements" value={workspace ? String(counts.engagements) : "—"} note="Live database count" />
            <Stat label="Sites in workspace" value={workspace ? String(counts.sites) : "—"} note="Configured client sites" />
            <Stat label="Open findings" value={workspace ? String(counts.findings) : "—"} note="Findings requiring attention" />
            <Stat label="Actions in progress" value={workspace ? String(counts.actions) : "—"} note="Actions not yet verified" />
          </div>
          <div className="panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">Workspace connection</div>
                <div className="panel-subtitle">Clerk identity · Neon workspace membership</div>
              </div>
              <span className={workspace ? "status complete" : "status pending"}>{workspace ? "Connected" : "Awaiting membership"}</span>
            </div>
            <div className="site-list">
              <div className="site-row">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Users size={16} /></div>
                  <div>
                    <div className="site-name">{workspace?.workspaceName ?? "NIKO CONSULT"}</div>
                    <div className="site-meta">{workspace ? workspace.workspaceSlug : "Clerk organisation membership is required"}</div>
                  </div>
                </div>
                <div className="site-meta">{workspace?.role ?? "No membership"}</div>
                <span className={workspace ? "status complete" : "status pending"}>{workspace ? "Active" : "Pending"}</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}
