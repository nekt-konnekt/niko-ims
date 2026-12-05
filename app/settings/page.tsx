import { ModulePage } from "@/components/module-ui";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";

export default async function WorkspaceSettingsPage() {
  const hasPublishableKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const hasSecretKey = Boolean(process.env.CLERK_SECRET_KEY);
  const hasDatabase = Boolean(process.env.DATABASE_URL);

  if (!hasPublishableKey || !hasSecretKey || !hasDatabase) {
    const missing = [
      !hasPublishableKey ? "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" : null,
      !hasSecretKey ? "CLERK_SECRET_KEY" : null,
      !hasDatabase ? "DATABASE_URL" : null,
    ].filter(Boolean) as string[];

    return (
      <ModulePage>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-purple-700">ADMINISTRATION</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Workspace settings</h1>
          <p className="mt-2 text-sm text-slate-500">Workspace identity, access and configuration status.</p>
        </div>
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-950">Workspace connection needs attention</h2>
          <p className="mt-2 text-sm leading-6 text-amber-900">The development preview is missing required environment configuration. Add the following variables to the Vercel Preview environment for the development branch, then redeploy:</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm font-mono text-amber-950">{missing.map(key => <li key={key}>{key}</li>)}</ul>
          <p className="mt-3 text-xs text-amber-900">Do not paste secret values into this page or commit them to GitHub.</p>
        </section>
      </ModulePage>
    );
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) {
    return (
      <ModulePage>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-purple-700">ADMINISTRATION</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Workspace settings</h1>
        </div>
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="font-semibold text-amber-950">No active organisation selected</h2>
          <p className="mt-2 text-sm text-amber-900">Use the organisation switcher in the sidebar to select your NIKO CONSULT workspace. Workspace settings are available after an organisation is selected.</p>
        </section>
      </ModulePage>
    );
  }

  const rows = [
    ["Workspace name", workspace.workspaceName],
    ["Workspace slug", workspace.workspaceSlug],
    ["Workspace type", workspace.kind === "internal" ? "Internal NIKO CONSULT workspace" : "Client workspace"],
    ["Your role", workspace.role.replaceAll("_", " ")],
    ["Identity provider", "Clerk"],
    ["Database", "Neon"],
    ["Environment", "Development preview"],
  ];

  return (
    <ModulePage>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-purple-700">ADMINISTRATION</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Workspace settings</h1>
        <p className="mt-2 text-sm text-slate-500">Review the identity, membership and connection details for the active workspace.</p>
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Workspace profile</h2>
          <p className="mt-1 text-xs text-slate-500">Sourced from the authenticated Clerk organisation and NIKO IMS workspace record.</p>
        </div>
        <dl className="divide-y divide-slate-100">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 px-5 py-4 sm:grid-cols-[220px_1fr] sm:items-center">
              <dt className="text-xs font-medium text-slate-500">{label}</dt>
              <dd className="break-words text-sm font-semibold capitalize text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-xl border border-purple-100 bg-purple-50/60 p-5">
        <h2 className="font-semibold text-slate-900">Access and security</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Workspace membership is managed through Clerk. Your current role is displayed above. Role changes, member invitations, audit-log review and configurable workspace policies are not yet available in this settings screen.</p>
      </section>
      <section className="rounded-xl border border-purple-100 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-semibold text-slate-900">Workspace members & roles</h2><p className="mt-1 text-sm text-slate-500">Invite consultants, review membership and manage role assignments.</p></div>
          <Link href="/settings/members" className="rounded-lg bg-purple-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-purple-800">Manage members</Link>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-500">Available to workspace owners and administrators. Role options depend on the roles configured in Clerk.</p>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Configuration status</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[["Clerk identity", hasPublishableKey && hasSecretKey], ["Neon database", hasDatabase], ["Workspace membership", true]].map(([label, ready]) => (
            <div key={String(label)} className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">{String(label)}</p>
              <p className={ready ? "mt-1 text-sm font-semibold text-emerald-700" : "mt-1 text-sm font-semibold text-amber-700"}>{ready ? "Connected" : "Needs configuration"}</p>
            </div>
          ))}
        </div>
      </section>
    </ModulePage>
  );
}
