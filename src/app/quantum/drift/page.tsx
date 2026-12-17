"use client"
import {useState} from 'react'
import {baseline,compare,block} from './drift'
const colors={same:'#64efc0',changed:'#edc873',removed:'#f08c82',added:'#83caff'}
export default function FileDrift(){
 const [saved,setSaved]=useState<Awaited<ReturnType<typeof baseline>>>()
 const [report,setReport]=useState<Awaited<ReturnType<typeof compare>>>()
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function run(task:()=>Promise<void>){
  setBusy(true);setMessage('');setReport(undefined)
  try{await task()}catch(e){setMessage(e instanceof SyntaxError?'Invalid JSON manifest.':e instanceof Error?e.message:'Unable to read file.')}finally{setBusy(false)}
 }
 function download(){
  if(!saved)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([saved.raw],{type:'application/json'}))
  a.download='file-drift.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function demo(){
  void run(async()=>{
   const bytes=new Uint8Array(block*32)
   const sample=await baseline(new Blob([bytes]))
   bytes[block*11+3]^=1
   setReport(await compare(new Blob([bytes]),sample.raw,sample.fingerprint))
   setMessage('Demo · One bit flipped in block 12 of a 2 MiB sample.')
  })
 }
 return <main className="shell py-10"><div className="mx-auto max-w-5xl">
 <p className="eyebrow">ML-DSA-65 · SHA-256 · 64 KiB blocks</p>
 <h1 className="mt-4 text-5xl tracking-tight">File Drift</h1>
 <p className="my-5 max-w-2xl text-[var(--muted)]">Find where a file changed. Save a signed map of the original, then check any later copy against that map in your browser.</p>
 <button className="button-secondary" disabled={busy} onClick={demo}>Try a one-bit edit ↗</button>
 <div className="mt-6 grid gap-5 md:grid-cols-2">
 <form className="glass-panel min-w-0 p-6" onChange={()=>{setSaved(undefined);setMessage('');setReport(undefined)}} onSubmit={e=>{
  e.preventDefault();const file=new FormData(e.currentTarget).get('file') as File
  void run(async()=>{setSaved(await baseline(file))})
 }}>
 <fieldset disabled={busy} className="min-w-0 space-y-4">
 <h2 className="text-2xl">01 / Create a baseline</h2>
 <label className="block text-sm">Original file · up to 128 MiB<input type="file" name="file" className="control mt-2 w-full" required/></label>
 {saved?<><button type="button" className="button-primary" onClick={download}>Download manifest</button>
 <p className="text-sm">Keep this signer fingerprint separately to detect a replaced manifest.</p>
 <code className="block break-all text-xs text-[var(--accent)]">{saved.fingerprint}</code></>:<button className="button-primary">Hash & sign</button>}
 </fieldset></form>
 <form className="glass-panel min-w-0 p-6" onChange={()=>{setReport(undefined);setMessage('')}} onSubmit={e=>{
  e.preventDefault();const data=new FormData(e.currentTarget)
  void run(async()=>{
   const m=data.get('manifest') as File
   if(m.size>160000)throw Error('Manifest exceeds 160 KB.')
   setReport(await compare(data.get('file') as File,await m.text(),String(data.get('pin'))))
  })
 }}>
 <fieldset disabled={busy} className="min-w-0 space-y-4">
 <h2 className="text-2xl">02 / Inspect a copy</h2>
 <label className="block text-sm">Signed manifest<input type="file" name="manifest" className="control mt-2 w-full" accept=".json" required/></label>
 <label className="block text-sm">File to check<input type="file" name="file" className="control mt-2 w-full" required/></label>
 <label className="block text-sm">Expected signer fingerprint (optional)<input name="pin" className="control mt-2 w-full" placeholder="Paste saved fingerprint"/></label>
 <button className="button-primary">Compare files</button>
 </fieldset></form></div>
 <p className="my-4 text-[var(--accent)]" role="status">{busy?'Processing locally…':message}</p>
 {report&&<section className="glass-panel space-y-4 p-6" aria-live="polite">
 <p className="eyebrow">Signature valid · {report.pinned?'Fingerprint matched':'Signer unconfirmed'}</p>
 <h2 className="text-2xl">{report.match?'Exact match':'Differences detected'}</h2>
 <p className="text-sm">Original {report.size.toLocaleString()} bytes · Current {report.actual.toLocaleString()} bytes</p>
 <div className="flex flex-wrap gap-1">{report.states.map((s,i)=><span key={i} title={'Block '+(i+1)+' · '+s} className="h-4 w-4 rounded-sm" style={{background:colors[s]}}/>)}</div>
 <div className="flex flex-wrap gap-4 text-sm">{Object.entries(colors).map(([k,c])=><span key={k} style={{color:c}}>{report.states.filter(s=>s===k).length} {k}</span>)}</div>
 {!report.match&&<div className="max-h-48 overflow-auto font-mono text-xs">{report.states.map((s,i)=>s==='same'?null:<p key={i} className="py-1">Block {i+1} · {s} · offsets {i*block}–{Math.min((i+1)*block,Math.max(report.size,report.actual))-1}</p>)}</div>}
 <code className="block break-all text-xs">Key · {report.fingerprint}</code></section>}
 <p className="mt-5 text-sm leading-6 text-[var(--muted)]">Each baseline uses a temporary signing key. Manifests contain file size and block hashes. Share them only with trusted recipients. Insertions can shift every following block. A match alone cannot establish who created the file.</p>
 </div></main>
}