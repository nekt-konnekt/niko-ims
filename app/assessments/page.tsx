import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { ModuleActionLink, ModuleCard, ModuleEmptyState, ModuleHeader, ModulePage } from "@/components/module-ui";

export default async function AssessmentsPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const ws = await getCurrentWorkspace();
  if (!ws) redirect("/dashboard");
  const sql = getDb();
  const rows = await sql.query(
    "SELECT a.id,a.name,a.status,a.created_at,e.name AS engagement_name,c.name AS client_name,(SELECT count(*)::int FROM assessment_responses ar WHERE ar.workspace_id=a.workspace_id AND ar.assessment_id=a.id) AS total,(SELECT count(*)::int FROM assessment_responses ar WHERE ar.workspace_id=a.workspace_id AND ar.assessment_id=a.id AND ar.status<>'not_assessed') AS answered FROM assessments a JOIN engagements e ON e.id=a.engagement_id AND e.workspace_id=a.workspace_id JOIN clients c ON c.id=e.client_id AND c.workspace_id=e.workspace_id WHERE a.workspace_id=$1 ORDER BY a.updated_at DESC",
    [ws.workspaceId]
  ) as Array<{ id: string; name: string; status: string; created_at: string; engagement_name: string; client_name: string; total: number; answered: number }>;
  const internal = ws.kind === "internal";

  return <ModulePage>
    <ModuleHeader
      eyebrow="NIKO CONSULT · QUALITY & DELIVERY"
      title="Assessments & audits"
      description="Execute framework-based assessments within consulting engagements."
      action={internal ? <ModuleActionLink href="/assessments/new">Create assessment</ModuleActionLink> : undefined}
    />
    <ModuleCard title="Assessment register" meta={<span className="module-count">{rows.length} assessments</span>}>
      {rows.length ? <div className="module-record-list">
        {rows.map(a => {
          const progress = a.total ? Math.round(a.answered / a.total * 100) : 0;
          return <Link key={a.id} href={"/assessments/" + a.id} className="module-record">
            <div className="module-record-main">
              <strong>{a.name}</strong>
              <span>{a.engagement_name} · {a.client_name}</span>
              <small>{a.created_at.slice(0, 10)}</small>
            </div>
            <span className={`module-status status-${a.status.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>{a.status.replaceAll("_", " ")}</span>
            <div className="module-progress">
              <div><strong>{progress}%</strong><small>{a.answered}/{a.total} criteria</small></div>
              <span><i style={{ width: progress + "%" }} /></span>
            </div>
          </Link>;
        })}
      </div> : <ModuleEmptyState title="No assessments yet" description="Create an assessment from an engagement with an active framework edition and NIKO assessment questions." />}
    </ModuleCard>
  </ModulePage>;
}
