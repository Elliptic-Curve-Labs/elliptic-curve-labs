"use client"
import {useState} from 'react'
import {seal,verify} from './seal'

type Batch=Awaited<ReturnType<typeof seal>>
export default function BatchSeal(){
 const [files,setFiles]=useState<File[]>([]),[batch,setBatch]=useState<Batch>(),[busy,setBusy]=useState(false)
 const [result,setResult]=useState(''),[error,setError]=useState('')
 async function run(task:()=>Promise<void>){
  setBusy(true);setError('');setResult('')
  try{await task()}catch(e){setError(e instanceof SyntaxError?'Select a valid JSON receipt.':e instanceof Error?e.message:'Could not process the files.')}finally{setBusy(false)}
 }
 function download(i:number){
  if(!batch)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([batch.proofs[i]],{type:'application/json'}))
  a.download='ecl-proof-'+(i+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 return <main className="shell py-10"><div className="mx-auto max-w-5xl">
 <p className="eyebrow">Elliptic Curve Labs · SHA-256 / ML-DSA-65</p>
 <h1 className="mt-4 text-5xl tracking-tight">Batch Seal</h1>
 <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">Sign a batch once. Share one file and its receipt so anyone can verify its inclusion without receiving the other files.</p>
 <div className="mt-8 grid gap-5 md:grid-cols-2">
 <fieldset disabled={busy} className="glass-panel min-w-0 space-y-5 p-6">
 <h2 className="text-2xl">01 / Seal files</h2>
 <label className="block text-sm">2–64 files · 32 MiB each
 <input type="file" multiple className="control mt-2 w-full" onChange={e=>{setFiles(Array.from(e.target.files??[]));setBatch(undefined);setError('');setResult('')}}/></label>
 <button className="button-primary" disabled={!!batch} onClick={()=>run(async()=>setBatch(await seal(files)))}>Sign Merkle root</button>
 {batch&&<div className="space-y-3"><p className="eyebrow">{files.length} files · 1 signature</p>
 <p className="text-sm">Root</p><code className="block break-all text-xs">{batch.root}</code>
 <p className="text-sm">Signing key fingerprint</p><code className="block break-all text-xs text-[var(--accent)]">{batch.fingerprint}</code>
 <p className="text-sm">Send the fingerprint separately over a trusted channel. Download receipts before leaving this page.</p>
 {files.map((file,i)=><button className="button-secondary w-full" key={i} onClick={()=>download(i)}><span className="truncate">{i+1}. {file.name}</span> ↓</button>)}</div>}
 </fieldset>
 <form onChange={()=>{setResult('');setError('')}} onSubmit={e=>{
  e.preventDefault();const data=new FormData(e.currentTarget)
  void run(async()=>{
   const receipt=data.get('receipt') as File,pin=String(data.get('pin')).trim()
   if(receipt.size>16000)throw Error('Receipt exceeds 16 KB.')
   const v=await verify(data.get('file') as File,await receipt.text(),pin)
   setResult('Verified file '+(v.index+1)+' of '+v.count+' · '+(pin?'Fingerprint matched':'Signer identity unconfirmed')+' · Key fingerprint '+v.fingerprint+' · Root '+v.root)
  })
 }} className="glass-panel min-w-0 p-6"><fieldset disabled={busy} className="min-w-0 space-y-5">
 <h2 className="text-2xl">02 / Verify inclusion</h2>
 <label className="block text-sm">Original file<input required className="control mt-2 w-full" type="file" name="file"/></label>
 <label className="block text-sm">Receipt<input required className="control mt-2 w-full" type="file" name="receipt" accept=".json"/></label>
 <label className="block text-sm">Expected key fingerprint (optional)<input className="control mt-2 w-full" name="pin" placeholder="SHA-256 fingerprint"/></label>
 <button className="button-primary">Verify proof</button>
 {result&&<p role="status" className="break-all text-sm text-[var(--accent)]">{result}</p>}
 </fieldset></form></div>
 <p role="status" className="mt-4 text-[var(--accent)]">{busy?'Processing locally…':error}</p>
 <p className="mt-5 max-w-3xl text-sm leading-6 text-[var(--muted)]">Each batch uses a temporary signing key in your browser. Receipts include the batch size, file position and sibling hashes. They bind file contents, not filenames. Verification is off-chain and provides no timestamp or proof of authorship.</p>
 </div></main>
}
