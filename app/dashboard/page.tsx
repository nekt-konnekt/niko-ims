import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  Activity,
  ArrowUpRight,
  ClipboardCheck,
  FileText,
  FolderKanban,
  Gauge,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/dashboard", icon: Gauge, active: true },
  { label: "Organisations", href: "#organisations", icon: Users },
  { label: "Engagements", href: "#engagements", icon: FolderKanban },
  { label: "Assessments", href: "#assessments", icon: ClipboardCheck },
  { label: "Evidence", href: "#evidence", icon: FileText },
  { label: "Findings & Actions", href: "#findings", icon: ShieldCheck },
  { label: "Reports", href: "#reports", icon: Activity },
];

const sites = [
  { name: "Biase Plantation", location: "Cross River State", engagement: "Initial assessment setup", status: "Setup pending" },
  { name: "Eyop Plantation", location: "Cross River State", engagement: "Initial assessment setup", status: "Setup pending" },
  { name: "Calaro Mill", location: "Cross River State", engagement: "Initial assessment setup", status: "Setup pending" },
];

export default async function DashboardPage() {
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  if (hasClerkKey) {
    const session = await auth();
    await session.protect();
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div className="brand-copy">
            <div className="brand-name">NIKO IMS</div>
            <div className="brand-sub">ASSESSMENT WORKSPACE</div>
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
          Integrated Management System<br />
          Development workspace · v0.1
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumb">Workspace&nbsp; / &nbsp;<strong>Overview</strong></div>
          <div className="topbar-right">
            <span className="workspace-pill">NIKO Internal</span>
            {hasClerkKey ? (
              <span className="text-xs text-slate-600"><UserMenu /></span>
            ) : (
              <span className="text-xs text-slate-500">Development preview</span>
            )}
          </div>
        </header>

        <section className="content">
          {!hasClerkKey && (
            <div className="setup-banner">
              <strong>Authentication is not configured yet.</strong> Add your Clerk development keys to <code>.env.local</code> before using this workspace with real user accounts. Do not add keys to GitHub.
            </div>
          )}

          <div className="page-heading">
            <div>
              <div className="eyebrow">NIKO CONSULT · CONTROL CENTRE</div>
              <h1>Good morning</h1>
              <p className="page-description">A clear view of assessment activity, client engagements and outstanding work.</p>
            </div>
            <button className="primary-button" type="button"> <FolderKanban size={15} /> New engagement </button>
          </div>

          <div className="stats-grid">
            <Stat label="Active engagements" value="—" note="No engagements created yet" />
            <Stat label="Sites in workspace" value="03" note="Initial pilot sites configured as targets" />
            <Stat label="Open findings" value="—" note="No assessment findings recorded" />
            <Stat label="Actions awaiting review" value="—" note="No corrective actions recorded" />
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <div className="panel-title">Initial pilot sites</div>
                <div className="panel-subtitle">Wilmar · Candidate sites for initial configuration</div>
              </div>
              <Link className="muted-link" href="#organisations">View all <ArrowUpRight size={13} className="inline" /></Link>
            </div>
            <div className="site-list">
              {sites.map((site) => (
                <div className="site-row" key={site.name}>
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><MapPin size={16} /></div>
                    <div>
                      <div className="site-name">{site.name}</div>
                      <div className="site-meta">{site.location} · {site.engagement}</div>
                    </div>
                  </div>
                  <div className="site-meta">Wilmar</div>
                  <span className="status pending">{site.status}</span>
                </div>
              ))}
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

async function UserMenu() {
  const { UserButton } = await import("@clerk/nextjs");
  return <UserButton afterSignOutUrl="/" />;
}
