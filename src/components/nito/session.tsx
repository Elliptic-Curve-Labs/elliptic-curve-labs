"use client";
import { useEffect, useRef, useState } from "react";
import { useNitoConnection, NitoConnectionCard } from "./connection";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";
type Model={id:string;name:string};
export function NitoSession(){
 const {key}=useNitoConnection();
 const draft=usePrivateDraft("nito-confidential","");
 const [models,setModels]=useState<Model[]>([]),[model,setModel]=useState("");
 const [catalogError,setCatalogError]=useState("");
 const [loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[output,setOutput]=useState("");
 const [review,setReview]=useState<{prompt:string;model:string}|null>(null);
 const flight=useRef(false);
 useEffect(()=>{const controller=new AbortController();fetch("/api/nito/models",{signal:controller.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);if(!controller.signal.aborted)setModels(d.models);}).catch(e=>{if(!controller.signal.aborted)setCatalogError(e instanceof Error?e.message:"Discovery failed");}).finally(()=>{if(!controller.signal.aborted)setLoading(false);});return ()=>controller.abort();},[retry]);
 const selected=models.find(m=>m.id===model)??models[0];
 async function run(){if(flight.current||!review||!key)return;const request=review;flight.current=true;setBusy(true);setError("");setOutput("");setReview(null);try{const r=await fetch("/api/inference",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...request,apiKey:key,provider:"nito"})});const d=await r.json();if(!r.ok)throw Error(d.error);setOutput(d.text);}catch(e){setError(e instanceof Error?e.message:"Inference failed");}finally{flight.current=false;setBusy(false);}}
 return <section className="grid min-w-0 gap-5" aria-label="Confidential inference"><div><p className="eyebrow">Encrypted drafts / Provider inference</p><h2 className="mt-3 text-3xl">A confidential space for your next thought.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">Draft with encryption in your browser, choose a confidential model, and approve each request. Text execution uses the confidential provider API through this site over HTTPS.</p></div>
 {!key ? <NitoConnectionCard/> : <p className="text-xs text-[var(--accent)]">Session key added · Confidential text</p>}
 <div className="glass-panel grid min-w-0 gap-6 rounded-xl p-5 lg:grid-cols-2"><div>
 {loading ? <p className="text-sm">Loading confidential models…</p> : catalogError ? <div role="alert"><p className="text-sm">{catalogError}</p><button className="button-secondary mt-3" onClick={()=>{setLoading(true);setCatalogError("");setRetry(x=>x+1);}}>Retry models</button></div> : models.length ? <label className="text-xs">Confidential model<select disabled={busy} className="control mt-2 w-full px-3" value={selected?.id??""} onChange={e=>{setModel(e.target.value);setReview(null);}}>{models.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label> : <p>No confidential text models are available.</p>}
 <label className="mt-4 block text-xs">Private draft<textarea disabled={busy} rows={6} maxLength={24000} className="control mt-2 w-full p-3" value={draft.value} onChange={e=>{draft.update(e.target.value);setReview(null);}} placeholder="Explore an idea, review code, or reason through a question…"/></label><PrivateDraft draft={draft}/>
 <button className="button-primary mt-4" disabled={busy||!key||!selected||!draft.value.trim()||loading||!!catalogError} onClick={()=>setReview({prompt:draft.value,model:selected.id})}>{busy?"Running confidential inference…":"Review inference request"}</button>
 {review ? <div className="modal-glass mt-4 rounded-lg p-4"><h3>Send to inference provider</h3><p className="mt-2 break-words text-xs leading-6 text-[var(--muted)]">Model: {review.model}. This uses your provider account credits. The prompt passes through this site’s server to the provider; this connection is HTTPS, not client-side end-to-end encryption.</p><div className="mt-3 flex gap-3"><button className="button-secondary" onClick={()=>setReview(null)}>Cancel</button><button className="button-primary" disabled={!key||busy} onClick={()=>void run()}>Confirm & run</button></div></div>:null}
 {error?<p role="alert" className="mt-3 text-sm text-[var(--danger)]">{error}</p>:null}</div><div className="min-w-0"><p className="eyebrow">Confidential model response</p><pre aria-live="polite" className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-7">{output||"Your response will appear here."}</pre></div></div></section>;
}
