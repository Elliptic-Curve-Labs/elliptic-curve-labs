"use client"
import {useState} from 'react'
import Link from 'next/link'
import {signDocument} from '../reveal/reveal'
import {mergeReceipts} from './relay'

export default function Relay(){
 const [bundle,setBundle]=useState<Awaited<ReturnType<typeof mergeReceipts>>>()
 const [ids,setIds]=useState<number[]>([])
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('')
 const reset=()=>{setBundle(undefined);setIds([]);setStatus('')}
 async function run(fn:()=>Promise<void>){
  setBusy(true);setStatus('')
  try{await fn()}catch(e){setStatus(e instanceof SyntaxError?'Invalid receipt JSON.':e instanceof Error?e.message:'Could not verify the receipt.')}finally{setBusy(false)}
 }
 function demo(){
  reset()
  void run(async()=>{
   const d=await signDocument('Project Atlas\nBudget $12,000\nReview complete\nInternal ID 184\nRelease approved')
   setBundle(await mergeReceipts([d.exportProof([0,1,2]),d.exportProof([2,4])],d.fingerprint))
   setStatus('Demo · Two receipts share line 3. Line 4 was never disclosed.')
  })
 }
 return <main className="shell py-10"><div className="mx-auto max-w-5xl">
 <p className="eyebrow">ML-DSA-65 · Merkle inclusion proofs</p>
 <h1 className="mt-4 text-5xl tracking-tight">Proof Relay</h1>
 <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">Combine receipts from one signed document. Choose which verified lines to pass on without asking the signer for a new signature.</p>
 <div className="mt-6 grid items-start gap-5 md:grid-cols-2">
 <form className="glass-panel min-w-0 p-6" onChange={reset} onSubmit={e=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget),files=data.getAll('receipts') as File[],pin=String(data.get('pin')).trim()
  reset()
  void run(async()=>{
   if(files.length>16||files.some(f=>f.size>2000000)||files.reduce((n,f)=>n+f.size,0)>4000000)throw Error('Maximum 16 receipts, 2 MB each and 4 MB total.')
   setBundle(await mergeReceipts(await Promise.all(files.map(f=>f.text())),pin))
   setStatus(pin?'Expected key fingerprint matched.':'Signature verified. Check the fingerprint separately to confirm the signer.')
  })
 }}>
 <fieldset disabled={busy} className="min-w-0 space-y-5">
 <h2 className="text-2xl">01 / Verify receipts</h2>
 <label className="block text-sm">Selective Reveal receipts · up to 16<input className="control mt-2 w-full" type="file" name="receipts" accept=".json" multiple required/></label>
 <label className="block text-sm">Expected fingerprint (optional)<input name="pin" className="control mt-2 w-full" placeholder="SHA-256 of signer key"/></label>
 <div className="flex flex-wrap gap-2"><button className="button-primary">Verify & merge</button><button type="button" className="button-secondary" onClick={e=>{e.currentTarget.form?.reset();demo()}}>Try demo</button></div>
 <Link href="/quantum/reveal" className="block text-sm text-[var(--accent)]">Create or verify a receipt ↗</Link>
 </fieldset></form>
 <section className="glass-panel min-w-0 space-y-4 p-6">
 <h2 className="text-2xl">02 / Choose lines</h2>
 {!bundle?<p className="text-sm text-[var(--muted)]">Try the demo to merge two overlapping receipts. Nothing is selected for sharing by default.</p>:<>
 <p className="eyebrow">{bundle.rows.length} of {bundle.count} available · {bundle.overlap} duplicates removed</p>
 <div className="flex flex-wrap gap-1">{Array.from({length:bundle.count},(_,i)=><span key={i} title={'Line '+(i+1)} className="h-2 w-3 rounded-sm" style={{background:ids.includes(i)?'var(--accent)':bundle.rows.some(r=>r.index===i)?'var(--muted)':'var(--line)'}}/>)}</div>
 {bundle.rows.map(({line,index})=><label key={index} className="flex gap-3 border-b border-[var(--line)] pb-3 text-sm"><input type="checkbox" disabled={busy} checked={ids.includes(index)} onChange={()=>setIds(ids.includes(index)?ids.filter(i=>i!==index):[...ids,index])}/><span className="min-w-0 whitespace-pre-wrap break-words">{index+1}. {line}</span></label>)}
 <button className="button-primary disabled:opacity-40" disabled={busy||!ids.length} onClick={()=>void run(async()=>{
  const raw=await bundle.exportLines(ids)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download='ecl-relay.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  setStatus('Export verified against the original root. Download requested.')
 })}>Download proof · {ids.length} selected</button>
 <details className="text-sm"><summary>Signing key & root</summary><p className="mt-3">Key fingerprint</p><code className="block break-all text-xs">{bundle.fingerprint}</code><p className="mt-3">Signed root</p><code className="block break-all text-xs">{bundle.root}</code></details></>}
 </section></div>
 <p role="status" className="mt-4 text-[var(--accent)]">{busy?'Checking locally…':status}</p>
 <p className="mt-6 max-w-3xl text-sm leading-6 text-[var(--muted)]">Receipts keep the original line numbers, total count, sibling hashes and signed root. Anyone with matching receipts can combine them. Forwarded excerpts can omit context. The signer has not approved your selection.</p>
 </div></main>
}
