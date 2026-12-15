"use client"
import {useState} from 'react'
import {signDocument,checkProof} from './reveal'

export default function Reveal(){
 const [text,setText]=useState('Project: Atlas\nBudget: $48,000\nStatus: Approved\nInternal reference: R-124')
 const [doc,setDoc]=useState<Awaited<ReturnType<typeof signDocument>>>()
 const [ids,setIds]=useState<number[]>([])
 const [result,setResult]=useState<Awaited<ReturnType<typeof checkProof>>>()
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[pin,setPin]=useState('')
 async function run(fn:()=>Promise<void>){
  setBusy(true);setError('');setResult(undefined)
  try{await fn()}catch(e){setError(e instanceof SyntaxError?'Invalid JSON receipt.':e instanceof Error?e.message:'Unable to verify.')}finally{setBusy(false)}
 }
 function save(){
  if(!doc||!ids.length)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([doc.exportProof(ids)],{type:'application/json'}))
  a.download='elliptic-reveal.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 return <main className="shell py-10"><div className="mx-auto max-w-5xl">
 <p className="eyebrow">ML-DSA-65 · Salted Merkle proofs</p>
 <h1 className="mt-4 text-5xl tracking-tight">Selective Reveal</h1>
 <p className="mt-4 max-w-2xl text-[var(--muted)]">Sign once. Share only the lines you choose. A recipient can check those lines against the signed root without seeing the rest.</p>
 <div className="mt-8 grid gap-5 md:grid-cols-2">
 <fieldset disabled={busy} className="glass-panel min-w-0 space-y-4 p-6">
 <h2 className="text-2xl">01 / {doc?'Choose what to share':'Sign a document'}</h2>
 {!doc?<><label className="block text-sm">2–64 lines · One statement per line
 <textarea spellCheck={false} className="control mono mt-3 w-full" rows={7} value={text} onChange={e=>setText(e.target.value)}/></label>
 <button className="button-primary" onClick={()=>run(async()=>{setDoc(await signDocument(text));setIds([])})}>Sign locally</button></>:<>
 {doc.lines.map((l,i)=><label key={i} className="flex cursor-pointer items-start gap-3 border-b border-[var(--line)] pb-3 text-sm">
 <input type="checkbox" className="mt-1" checked={ids.includes(i)} onChange={()=>{setResult(undefined);setIds(ids.includes(i)?ids.filter(j=>i!==j):[...ids,i])}}/>
 <span className="min-w-0 whitespace-pre-wrap break-words">{i+1}. {l}</span></label>)}
 <p className="eyebrow">{ids.length} shared · {doc.lines.length-ids.length} hidden</p>
 <button disabled={!ids.length} className="button-primary disabled:opacity-40" onClick={save}>Download proof</button>
 <button className="button-secondary" onClick={()=>{setDoc(undefined);setResult(undefined);setError('')}}>Start over</button>
 <p className="text-sm">Send this key fingerprint separately through a trusted channel.</p>
 <code className="block break-all text-xs text-[var(--accent)]">{doc.fingerprint}</code>
 <p className="text-sm">Signed root</p><code className="block break-all text-xs">{doc.root}</code></>}
 </fieldset>
 <form className="glass-panel min-w-0 p-6" onChange={()=>{setResult(undefined);setError('')}} onSubmit={e=>{
 e.preventDefault();const f=new FormData(e.currentTarget).get('receipt') as File
 void run(async()=>{if(f.size>2000000)throw Error('Receipt exceeds 2 MB.');setResult(await checkProof(await f.text(),pin))})
 }}>
 <fieldset disabled={busy} className="min-w-0 space-y-4">
 <h2 className="text-2xl">02 / Verify a proof</h2>
 <label className="block text-sm">Disclosure receipt<input className="control mt-2 w-full" name="receipt" type="file" required accept=".json"/></label>
 <label className="block text-sm">Expected signer fingerprint (optional)<input className="control mt-2 w-full" value={pin} onChange={e=>setPin(e.target.value)} placeholder="SHA-256 fingerprint"/></label>
 <div className="flex flex-wrap gap-2"><button className="button-primary">Verify receipt</button>
 {doc&&ids.length>0&&<button type="button" className="button-secondary" onClick={()=>run(async()=>setResult(await checkProof(doc.exportProof(ids),pin||doc.fingerprint)))}>Preview proof</button>}</div>
 {result&&<div role="status" className="space-y-3"><p className="eyebrow">Verified · {result.rows.length} of {result.count} lines</p>
 {result.rows.map(r=><p key={r.index} className="break-words whitespace-pre-wrap text-sm">{r.index+1}. {r.line}</p>)}
 <p className="text-xs">Verified key · Compare with a trusted fingerprint</p><code className="block break-all text-xs">{result.fingerprint}</code>
 <p className="text-xs">Signed root</p><code className="block break-all text-xs">{result.root}</code></div>}
 </fieldset></form></div>
 <p role="status" className="mt-4 text-[var(--accent)]">{busy?'Processing locally…':error}</p>
 <p className="mt-5 max-w-3xl text-sm leading-6 text-[var(--muted)]">A temporary key signs the root in this browser. Receipts reveal line positions, total count and sibling hashes. Receipts from one signing session share a root and can be linked. Verification checks inclusion, not truth or identity. Save your proofs before leaving.</p>
 </div></main>
}
