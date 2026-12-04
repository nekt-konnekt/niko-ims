"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Engagement={id:string;name:string;client_name:string};
type LinkOption={id:string;label:string;engagement_id:string};
export function EvidenceUploader({engagements,responses,findings}:{engagements:Engagement[];responses:LinkOption[];findings:LinkOption[]}) {
  const router=useRouter();
  const [file,setFile]=useState<File|null>(null);
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [engagementId,setEngagementId]=useState(engagements[0]?.id??"");
  const [evidenceType,setEvidenceType]=useState("document");
  const [responseId,setResponseId]=useState("");
  const [findingId,setFindingId]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const availableResponses=responses.filter(x=>x.engagement_id===engagementId);
  const availableFindings=findings.filter(x=>x.engagement_id===engagementId);
  async function upload() {
    if(!file||!engagementId||title.trim().length<2)return;
    setBusy(true);setError("");setSuccess("");
    try {
      const intent=await fetch("/api/evidence/upload-intent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:file.name,contentType:file.type,size:file.size})});
      const prepared=await intent.json();
      if(!intent.ok)throw new Error(prepared.error||"Could not prepare upload.");
      const put=await fetch(prepared.uploadUrl,{method:"PUT",headers:{"Content-Type":prepared.contentType},body:file});
      if(!put.ok)throw new Error("File upload failed. Check the R2 bucket CORS configuration and try again.");
      const complete=await fetch("/api/evidence/complete",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({filename:file.name,contentType:prepared.contentType,objectKey:prepared.objectKey,title,description,engagementId,evidenceType,responseId,findingId})});
      const saved=await complete.json();
      if(!complete.ok)throw new Error(saved.error||"Could not register uploaded evidence.");
      setSuccess("Evidence uploaded and registered.");
      setFile(null);setTitle("");setDescription("");setResponseId("");setFindingId("");
      const input=document.getElementById("evidence-file") as HTMLInputElement|null;if(input)input.value="";
      router.refresh();
    } catch(e) { setError(e instanceof Error?e.message:"Upload failed."); }
    finally { setBusy(false); }
  }
  return <section className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-bold text-slate-800">Add evidence</h2><p className="mt-1 text-xs text-slate-500">Files are uploaded directly to private Cloudflare R2 storage.</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">15 MB maximum</span></div>
    <div className="mt-5 grid gap-4 md:grid-cols-2">
      <label className="text-xs font-semibold text-slate-700">Evidence title<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} placeholder="e.g. Fire safety inspection record" className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal"/></label>
      <label className="text-xs font-semibold text-slate-700">Engagement<select value={engagementId} onChange={e=>{setEngagementId(e.target.value);setResponseId("");setFindingId("");}} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="">Select engagement</option>{engagements.map(e=><option key={e.id} value={e.id}>{e.name} · {e.client_name}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-700">Evidence category<select value={evidenceType} onChange={e=>setEvidenceType(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="document">Document</option><option value="photograph">Photograph</option><option value="record">Record</option><option value="interview">Interview</option><option value="other">Other</option></select></label>
      <label className="text-xs font-semibold text-slate-700">Attach to assessment question (optional)<select value={responseId} onChange={e=>setResponseId(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="">Engagement only</option>{availableResponses.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-700 md:col-span-2">Attach to finding (optional)<select value={findingId} onChange={e=>setFindingId(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal"><option value="">No finding selected</option>{availableFindings.map(x=><option key={x.id} value={x.id}>{x.label}</option>)}</select></label>
      <label className="text-xs font-semibold text-slate-700 md:col-span-2">Description<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={2} maxLength={4000} placeholder="What does this evidence demonstrate? Include context, source or capture details." className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-normal"/></label>
      <label className="text-xs font-semibold text-slate-700 md:col-span-2">Select file<input id="evidence-file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv,.docx,.xlsx,.pptx" onChange={e=>{const next=e.target.files?.[0]??null;setFile(next);if(next&&!title)setTitle(next.name.replace(/\\.[^.]+$/,""));}} className="mt-1.5 block w-full rounded-lg border border-slate-200 p-2 text-sm font-normal file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-800"/></label>
    </div>
    {error?<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>:null}{success?<p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">{success}</p>:null}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-[11px] text-slate-400">PDF, JPG, PNG, WEBP, TXT, CSV, DOCX, XLSX and PPTX</p><button type="button" disabled={busy||!file||!engagementId||title.trim().length<2} onClick={upload} className="rounded-lg bg-emerald-700 px-5 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">{busy?"Uploading securely…":"Upload evidence"}</button></div>
  </section>;
}
