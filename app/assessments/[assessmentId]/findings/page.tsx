import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/lib/workspace";
import { getDb } from "@/lib/db";
import { createFindingFromAssessmentResponse, approveFinding } from "../../actions";
import { createCorrectiveAction } from "@/app/actions/actions";

type ResponseRow = { id:string; status:string; reference_code:string; criterion_title:string; question_text:string };
type FindingRow = { id:string; title:string; classification:string; status:string; recommendation:string|null; response_id:string };

export default async function AssessmentFindingsPage({params}:{params:Promise<{assessmentId:string}>}) {
  const {assessmentId}=await params;
  if(!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) redirect("/dashboard");
  const ws=await getCurrentWorkspace();
  if(!ws || ws.kind!=="internal") redirect("/dashboard");
  const sql=getDb();
  const heads=await sql.query(
    "SELECT a.id,a.name,a.status,e.name AS engagement_name FROM assessments a JOIN engagements e ON e.workspace_id=a.workspace_id AND e.id=a.engagement_id WHERE a.workspace_id=$1 AND a.id=$2 LIMIT 1",
    [ws.workspaceId,assessmentId]
  ) as Array<{id:string;name:string;status:string;engagement_name:string}>;
  const assessment=heads[0];
  if(!assessment) notFound();
  const responses=await sql.query(
    "SELECT ar.id,ar.status,r.reference_code,r.title AS criterion_title,q.question_text FROM assessment_responses ar JOIN assessment_questions q ON q.id=ar.question_id JOIN requirements r ON r.id=q.requirement_id WHERE ar.workspace_id=$1 AND ar.assessment_id=$2 ORDER BY r.sort_order,r.reference_code,q.sort_order",
    [ws.workspaceId,assessmentId]
  ) as ResponseRow[];
  const findings=await sql.query(
    "SELECT ao.response_id,f.id,f.title,f.classification,f.status,f.recommendation FROM assessment_observations ao JOIN findings f ON f.workspace_id=ao.workspace_id AND f.observation_id=ao.observation_id WHERE ao.workspace_id=$1 AND ao.assessment_id=$2 ORDER BY f.created_at DESC",
    [ws.workspaceId,assessmentId]
  ) as FindingRow[];
  const findingsByResponse=findings.reduce<Record<string,FindingRow[]>>((acc,item)=>{(acc[item.response_id]??=[]).push(item);return acc;},{});
  const editable=["draft","in_progress"].includes(assessment.status);
  return <div className="min-h-screen bg-[#f7f8fa]">
    <header className="border-b border-slate-200 bg-white px-8 py-6 text-xs text-slate-500"><Link href="/assessments">Assessments</Link> / <Link href={"/assessments/"+assessmentId}>{assessment.name}</Link> / Findings</header>
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-10">
      <div><div className="text-[10px] font-bold uppercase tracking-[.14em] text-emerald-700">ASSESSMENT FOLLOW-THROUGH</div><h1 className="mt-2 text-3xl font-bold">Observations & findings</h1><p className="mt-2 text-sm text-slate-500">{assessment.name} · {assessment.engagement_name}</p></div>
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">All observations and findings created here are internal drafts. They are not visible to client workspaces and are not released automatically.</div>
      {responses.map(response=><section key={response.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <div><div className="text-[11px] font-bold text-emerald-700">{response.reference_code} · {response.criterion_title}</div><p className="mt-2 text-sm font-semibold text-slate-800">{response.question_text}</p><p className="mt-1 text-xs text-slate-500">Response status: {response.status.replaceAll("_"," ")}</p></div>
        {(findingsByResponse[response.id]??[]).map(f=><div key={f.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3"><div className="flex flex-wrap justify-between gap-2"><strong className="text-sm">{f.title}</strong><span className="text-[10px] font-semibold uppercase text-slate-500">{f.classification.replaceAll("_"," ")} · {f.status}</span></div>{f.recommendation?<p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">Recommendation: {f.recommendation}</p>:null}{f.status==="draft"?<form action={approveFinding} className="mt-3"><input type="hidden" name="finding_id" value={f.id}/><button className="rounded-lg border border-emerald-700 px-3 py-2 text-[11px] font-bold text-emerald-800">Approve internal finding</button></form>:null}{f.status==="approved"?<form action={createCorrectiveAction} className="mt-3 grid gap-2 rounded-lg border border-emerald-100 bg-white p-3"><input type="hidden" name="finding_id" value={f.id}/><p className="text-xs font-bold text-emerald-800">Create corrective action</p><input name="title" required minLength={3} maxLength={180} placeholder="Action title" className="rounded-lg border border-slate-200 px-3 py-2 text-xs"/><textarea name="description" maxLength={3000} placeholder="Expected corrective outcome" className="rounded-lg border border-slate-200 px-3 py-2 text-xs"/><label className="text-xs text-slate-500">Due date<input name="due_date" type="date" className="mt-1 block rounded-lg border border-slate-200 px-3 py-2"/></label><button className="justify-self-start rounded-lg bg-emerald-700 px-3 py-2 text-[11px] font-bold text-white">Create action</button></form>:null}</div>)}
        {editable?<details className="rounded-lg border border-slate-200 p-4"><summary className="cursor-pointer text-xs font-bold text-emerald-800">Record an observation / raise a finding</summary><form action={createFindingFromAssessmentResponse} className="mt-4 grid gap-3">
          <input type="hidden" name="assessment_id" value={assessmentId}/><input type="hidden" name="response_id" value={response.id}/>
          <label className="text-xs font-semibold">Finding title *<input name="title" required minLength={3} maxLength={180} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal" placeholder="Briefly describe the issue or observation"/></label>
          <label className="text-xs font-semibold">Classification *<select name="classification" required className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="nonconformity">Nonconformity</option><option value="observation">Observation</option><option value="opportunity_for_improvement">Opportunity for improvement</option></select></label>
          <label className="text-xs font-semibold">Observed facts *<textarea name="description" required minLength={10} maxLength={5000} rows={3} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal" placeholder="Record objective evidence and what was observed"/></label>
          <label className="text-xs font-semibold">Recommended action<textarea name="recommendation" maxLength={5000} rows={3} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal" placeholder="Suggest a corrective or improvement action"/></label>
          <button className="justify-self-start rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white">Save internal finding</button>
        </form></details>:null}
      </section>)}
      {responses.length===0?<p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">No assessment responses exist yet. Add an active framework edition and NIKO-authored questions first.</p>:null}
      <Link href={"/assessments/"+assessmentId} className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700">Back to assessment</Link>
    </main>
  </div>;
}
