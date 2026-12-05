import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ModuleHeader, ModulePage } from "@/components/module-ui";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { releaseAssessmentReport } from "../actions";

type ReportSnapshot = {
  report_type: string;
  assessment_id: string;
  assessment_name: string;
  completed_at: string;
  client_name: string;
  client_legal_name: string | null;
  client_industry: string | null;
  engagement_name: string;
  engagement_reference: string | null;
  scope_statement: string | null;
  objectives: string | null;
  frameworks: Array<{code:string;name:string;edition:string}>;
  responses: Array<{framework_code:string;framework_name:string;edition:string;reference:string;criterion:string;question:string;result:string;response:string|null;evidence:Array<{title:string;type:string;filename:string}>}>;
  findings: Array<{title:string;description:string;classification:string;status:string;recommendation:string|null}>;
  corrective_actions: Array<{title:string;description:string|null;status:string;due_date:string|null}>;
};
type ReleaseRow = {id:string;release_version:number;released_at:string;snapshot:ReportSnapshot;released_by_name:string|null};

export default async function AssessmentReportPage({params}:{params:Promise<{assessmentId:string}>}) {
  const {assessmentId}=await params;
  if(!/^[0-9a-f-]{36}$/i.test(assessmentId)) notFound();
  if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const workspace=await getCurrentWorkspace();
  if(!workspace||workspace.kind!=="internal") redirect("/dashboard");
  const sql=getDb();
  const heads=await sql.query(
    "SELECT a.id,a.name,a.status::text AS status,e.name AS engagement_name,c.name AS client_name FROM assessments a JOIN engagements e ON e.workspace_id=a.workspace_id AND e.id=a.engagement_id JOIN clients c ON c.workspace_id=e.workspace_id AND c.id=e.client_id WHERE a.workspace_id=$1 AND a.id=$2 LIMIT 1",
    [workspace.workspaceId,assessmentId]
  ) as Array<{id:string;name:string;status:string;engagement_name:string;client_name:string}>;
  const assessment=heads[0]; if(!assessment) notFound();
  const releases=await sql.query(
    "SELECT rr.id,rr.release_version,rr.released_at,rr.snapshot,u.display_name AS released_by_name FROM record_releases rr LEFT JOIN app_users u ON u.id=rr.released_by WHERE rr.workspace_id=$1 AND rr.record_type='assessment_report' AND rr.record_id=$2 AND rr.revoked_at IS NULL ORDER BY rr.release_version DESC",
    [workspace.workspaceId,assessmentId]
  ) as ReleaseRow[];
  const latest=releases[0];
  const canRelease=["owner","admin","lead_consultant","reviewer"].includes(workspace.role);
  const report=latest?.snapshot;

  return <ModulePage>
    <div className="print:hidden"><ModuleHeader eyebrow="NIKO CONSULT · CLIENT REPORTING" title="Assessment report" description={assessment.client_name+" · "+assessment.engagement_name+" · "+assessment.name} action={<Link href={"/assessments/"+assessmentId} className="module-primary-action">Back to assessment</Link>}/></div>
    {!latest ? <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="font-semibold text-slate-900">No client report released</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">A client report can be created only after the assessment has passed review. The release stores an immutable snapshot and excludes private assessor notes and evidence that has not been approved for client release.</p>
      {assessment.status==="completed"&&canRelease?<form action={releaseAssessmentReport} className="mt-5"><input type="hidden" name="assessment_id" value={assessmentId}/><button className="rounded-lg bg-purple-700 px-4 py-3 text-sm font-semibold text-white">Generate and release client report</button></form>:<p className="mt-4 text-xs font-semibold text-amber-700">Assessment status: {assessment.status.replaceAll("_"," ")}. {canRelease?"Complete the assessment review first.":"You do not have permission to release reports."}</p>}
    </section> : <>
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-100 bg-purple-50/60 p-4 print:hidden">
        <div><p className="text-sm font-semibold text-purple-950">Released report · Version {latest.release_version}</p><p className="mt-1 text-xs text-purple-800">Released {new Date(latest.released_at).toLocaleString()} by {latest.released_by_name??"NIKO CONSULT"}</p></div>
        <button onClick={undefined} className="rounded-lg border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-800" type="button">Use your browser's Print command to save as PDF</button>
      </section>
      <article className="space-y-7 rounded-xl border border-slate-200 bg-white p-6 sm:p-10 print:border-0 print:p-0 print:shadow-none">
        <header className="border-b border-slate-200 pb-6">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-purple-700">NIKO CONSULT · CONFIDENTIAL CLIENT REPORT</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{report.report_type}</h1>
          <p className="mt-2 text-lg text-slate-600">{report.client_name}</p>
          {report.client_legal_name?<p className="text-sm text-slate-500">{report.client_legal_name}</p>:null}
          <p className="mt-4 text-sm text-slate-500">{report.engagement_name} · {report.assessment_name}</p>
          <p className="mt-1 text-xs text-slate-400">Assessment completed {report.completed_at?new Date(report.completed_at).toLocaleDateString():"Date not recorded"} · Report version {latest.release_version}</p>
        </header>
        <section><h2 className="text-lg font-bold text-slate-900">1. Engagement context</h2><p className="mt-2 text-sm leading-6 text-slate-700">{report.scope_statement||"Scope not recorded."}</p>{report.objectives?<p className="mt-2 text-sm leading-6 text-slate-700"><strong>Objectives:</strong> {report.objectives}</p>:null}</section>
        <section><h2 className="text-lg font-bold text-slate-900">2. Applicable frameworks</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{report.frameworks.map((f,i)=><div key={f.code+"-"+i} className="rounded-lg border border-slate-200 p-3"><p className="text-xs font-bold text-purple-700">{f.code}</p><p className="mt-1 text-sm font-semibold text-slate-800">{f.name}</p><p className="mt-1 text-xs text-slate-500">{f.edition}</p></div>)}</div></section>
        <section><h2 className="text-lg font-bold text-slate-900">3. Assessment results</h2><div className="mt-3 space-y-3">{report.responses.map((r,i)=><div key={i} className="break-inside-avoid rounded-lg border border-slate-200 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold text-purple-700">{r.framework_code} · {r.reference}</p><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold capitalize text-slate-700">{r.result.replaceAll("_"," ")}</span></div><p className="mt-2 text-sm font-semibold text-slate-900">{r.criterion}</p><p className="mt-1 text-sm text-slate-700">{r.question}</p>{r.response?<p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{r.response}</p>:null}{r.evidence.length?<div className="mt-3 border-t border-slate-100 pt-2"><p className="text-[10px] font-bold uppercase text-slate-400">Released supporting evidence</p>{r.evidence.map((ev,j)=><p key={j} className="mt-1 text-xs text-slate-600">{ev.title} · {ev.filename}</p>)}</div>:null}</div>)}</div></section>
        <section><h2 className="text-lg font-bold text-slate-900">4. Approved findings</h2>{report.findings.length?<div className="mt-3 space-y-3">{report.findings.map((f,i)=><div key={i} className="break-inside-avoid rounded-lg border border-slate-200 p-4"><p className="text-xs font-bold uppercase text-purple-700">{f.classification.replaceAll("_"," ")}</p><h3 className="mt-1 font-semibold text-slate-900">{f.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{f.description}</p>{f.recommendation?<p className="mt-2 text-sm text-slate-600"><strong>Recommendation:</strong> {f.recommendation}</p>:null}</div>)}</div>:<p className="mt-2 text-sm text-slate-500">No approved findings were included in this report snapshot.</p>}</section>
        <section><h2 className="text-lg font-bold text-slate-900">5. Corrective actions</h2>{report.corrective_actions.length?<div className="mt-3 space-y-2">{report.corrective_actions.map((a,i)=><div key={i} className="break-inside-avoid flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3"><div><p className="text-sm font-semibold text-slate-800">{a.title}</p>{a.description?<p className="mt-1 text-xs text-slate-500">{a.description}</p>:null}</div><span className="text-xs capitalize text-slate-600">{a.status.replaceAll("_"," ")} · {a.due_date??"No due date"}</span></div>)}</div>:<p className="mt-2 text-sm text-slate-500">No released corrective actions were included in this report snapshot.</p>}</section>
        <footer className="border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500">This report records the results of the stated NIKO CONSULT assessment at the time of release. It is not a certification decision, certificate, or guarantee of conformity. Certification decisions are made only by the relevant independent certification body.</footer>
      </article>
      {canRelease?<form action={releaseAssessmentReport} className="print:hidden"><input type="hidden" name="assessment_id" value={assessmentId}/><button className="rounded-lg border border-purple-300 bg-white px-4 py-2.5 text-xs font-semibold text-purple-800">Create new report version</button></form>:null}
      <section className="print:hidden rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Release history</h2><div className="mt-3 space-y-2">{releases.map(r=><div key={r.id} className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-3 text-xs"><span className="font-semibold text-slate-700">Version {r.release_version}</span><span className="text-slate-500">{new Date(r.released_at).toLocaleString()} · {r.released_by_name??"NIKO CONSULT"}</span></div>)}</div></section>
    </>}
  </ModulePage>;
}
