"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import {
  Activity, BookOpenCheck, BriefcaseBusiness, Building2,
  ChevronDown, ClipboardCheck, FileText, Gauge, Menu, Search, Settings2,
  ShieldCheck, Users, X,
} from "lucide-react";

const groups = [
  { label: "Workspace", items: [
    { label: "Overview", href: "/dashboard", icon: Gauge },
  ]},
  { label: "Consulting operations", items: [
    { label: "Clients & CRM", href: "/clients", icon: Users },
    { label: "Engagements", href: "/engagements", icon: BriefcaseBusiness },
    { label: "Assessments & audits", href: "/assessments", icon: ClipboardCheck },
  ]},
  { label: "Quality & delivery", items: [
    { label: "Standards library", href: "/standards", icon: BookOpenCheck },
    { label: "Documents & evidence", href: "/evidence", icon: FileText },
    { label: "Findings & actions", href: "/actions", icon: ShieldCheck },
    { label: "Reports & analytics", href: "/reports", icon: Activity },
  ]},
  { label: "Administration", items: [
    { label: "Workspace settings", href: "/settings", icon: Settings2 },
    { label: "Members & roles", href: "/settings/members", icon: Users },
  ]},
];

export function WorkspaceAppShell({ children, clerkEnabled = true }: { children: React.ReactNode; clerkEnabled?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const sectionLabels: Record<string, string> = { clients: "Clients & CRM", engagements: "Engagements", standards: "Standards library", assessments: "Assessments & audits", evidence: "Documents & evidence", actions: "Findings & actions", reports: "Reports & analytics" };
  const routeParts = pathname.split("/").filter(Boolean);
  const currentSection = routeParts[0] === "dashboard" ? "Overview" : sectionLabels[routeParts[0]] ?? "Workspace";
  const filtered = useMemo(() => groups.map(group => ({
    ...group,
    items: group.items.filter(item => item.label.toLowerCase().includes(query.toLowerCase())),
  })).filter(group => group.items.length), [query]);

  return (
    <div className="cms-shell">
      {open && <button aria-label="Close navigation" className="cms-backdrop" onClick={() => setOpen(false)} />}
      <aside className={open ? "cms-sidebar open" : "cms-sidebar"}>
        <div className="cms-sidebar-head">
          <Link href="/dashboard" className="cms-brand" onClick={() => setOpen(false)}>
            <span className="cms-brand-mark">N</span>
            <span><strong>NIKO CONSULT</strong><small>MANAGEMENT SYSTEM</small></span>
          </Link>
          <button className="cms-icon-button cms-mobile-close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={19}/></button>
        </div>
        <div className="cms-workspace-label">ACTIVE WORKSPACE</div>
        <div className="cms-org-switcher">
          {clerkEnabled ? <OrganizationSwitcher hidePersonal afterSelectOrganizationUrl="/dashboard" afterCreateOrganizationUrl="/dashboard" /> : <span className="cms-org-placeholder"><Building2 size={16}/> NIKO CONSULT Development</span>}
        </div>
        <label className="cms-search">
          <Search size={16}/>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a module..." aria-label="Find a module"/>
          <kbd>⌘ K</kbd>
        </label>
        <nav className="cms-nav">
          {filtered.map(group => <section className="cms-nav-group" key={group.label}>
            <div className="cms-nav-heading">{group.label}</div>
            {group.items.map(item => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
              return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={active ? "cms-nav-item active" : "cms-nav-item"}>
                <Icon size={17} strokeWidth={1.8}/><span>{item.label}</span>{("soon" in item && item.soon === true) ? <small>Later</small> : null}
              </Link>;
            })}
          </section>)}
          {!filtered.length && <p className="cms-no-results">No modules match that search.</p>}
        </nav>
        <div className="cms-sidebar-foot">
          <div className="cms-security-mark"><ShieldCheck size={16}/><span>Workspace protected</span></div>
          <div className="cms-user-row">{clerkEnabled ? <UserButton/> : <span className="cms-avatar-placeholder">N</span>}<span><strong>NIKO CONSULT</strong><small>Consulting workspace</small></span><ChevronDown size={15}/></div>
        </div>
      </aside>
      <div className="cms-main">
        <header className="cms-topbar">
          <div className="cms-topbar-left">
            <button className="cms-icon-button cms-menu-trigger" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20}/></button>
            <div className="cms-breadcrumb">NIKO CONSULT <span>/</span> <strong>{currentSection}</strong></div>
          </div>
          <div className="cms-topbar-right">
            <span className="cms-environment">DEVELOPMENT</span>
            {clerkEnabled ? <UserButton/> : <span className="cms-avatar-placeholder">N</span>}
          </div>
        </header>
        <main className="cms-page-content">{children}</main>
      </div>
    </div>
  );
}
