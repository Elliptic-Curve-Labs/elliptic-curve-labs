"use client"
import {useState} from 'react'
import Link from 'next/link'
import {demo,rescue} from './rescue'
const palette=['#64efc0','#83caff','#e8cb90','#cbabfa','#f6a6ce','#36c4cf','#abb478','#b9bffc']
type Result=Awaited<ReturnType<typeof rescue>>
export default function FileRescue(){
 const [result,setResult]=useState<Result>()
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('')
 function clear(){setResult(undefined);setStatus('')}
 async function run(action:()=>Promise<Result>,label:string){
  clear();setBusy(true)
  try{setResult(await action());setStatus(label)}
  catch(e){setStatus(e instanceof SyntaxError?'Invalid manifest JSON.':e instanceof Error?e.message:'Unable to process these files.')}
  finally{setBusy(false)}
 }
 function save(){
  if(!result?.file)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(result.file);a.download='recovered.bin';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 return <main className="shell py-10"><div className="mx-auto max-w-5xl">
 <p className="eyebrow">File Drift · SHA-256 · ML-DSA-65</p>
 <h1 className="mt-4 text-5xl tracking-tight">File Rescue</h1>
 <p className="my-5 max-w-2xl leading-7 text-[var(--muted)]">Rebuild a file from damaged copies. Each 64 KiB block must match the original signed manifest before it can be used.</p>
 <div className="flex flex-wrap gap-2">
 <button className="button-secondary" disabled={busy} onClick={()=>run(()=>demo(),'Demo · Two 2 MiB copies, each with 16 damaged blocks.')}>Try recovery</button>
 <button className="button-secondary" disabled={busy} onClick={()=>run(()=>demo(true),'Demo · Block 12 is damaged in both copies.')}>Try a missing block</button>
 </div>
 <div className="mt-6 grid items-start gap-5 md:grid-cols-2">
 <form className="glass-panel min-w-0 p-6" onChange={clear} onSubmit={e=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  void run(async()=>{
   const m=data.get('manifest') as File
   if(m.size>160000)throw Error('Manifest exceeds 160 KB.')
   return rescue(data.getAll('copies') as File[],await m.text(),String(data.get('pin')))
  },'Your files · Local recovery')
 }}>
 <fieldset disabled={busy} className="min-w-0 space-y-5">
 <h2 className="text-2xl">01 / Source files</h2>
 <label className="block text-sm">Signed File Drift manifest<input className="control mt-2 w-full" type="file" accept=".json" name="manifest" required/></label>
 <label className="block text-sm">2–8 copies · 128 MiB each max<input className="control mt-2 w-full" type="file" name="copies" multiple required/></label>
 <label className="block text-sm">Expected signer fingerprint (optional)<input className="control mt-2 w-full" name="pin" placeholder="Paste trusted SHA-256 fingerprint"/></label>
 <button className="button-primary">Rebuild & verify</button>
 <Link className="block text-sm text-[var(--accent)]" href="/quantum/drift">Create a baseline from an intact file ↗</Link>
 </fieldset></form>
 <section className="glass-panel min-w-0 space-y-4 p-6" aria-live="polite">
 <h2 className="text-2xl">02 / Recovery map</h2>
 <p className="text-sm text-[var(--muted)]">{busy?'Checking signatures and block hashes…':status||'Run either demo or choose files. Each color identifies which copy supplied a block.'}</p>
 {result&&<>
 <p className="eyebrow">{result.file?'Reconstruction verified':'Incomplete'} · {result.sources.length-result.missing.length} / {result.sources.length} blocks</p>
 <div className="flex flex-wrap gap-1">{result.sources.map((s,i)=><span key={i} title={'Block '+(i+1)+' · '+(s<0?'missing':'copy '+(s+1))} className="size-4 rounded-sm" style={{background:s<0?'#ff827c':palette[s]}}/>)}</div>
 <div className="flex flex-wrap gap-3 text-sm">{palette.map((color,i)=>{
 const n=result.sources.filter(s=>s===i).length
 return n?<span key={i} style={{color}}>Copy {i+1} · {n}</span>:null
 })}</div>
 {result.file?<><button className="button-primary" onClick={save}>Download verified file</button><p className="text-xs">Recovered {result.size.toLocaleString()} bytes. Rename recovered.bin with the original extension.</p></>:<p className="max-h-32 overflow-auto text-sm text-[var(--danger)]">Missing blocks {result.missing.join(', ')}. Include another copy to continue.</p>}
 <p className="text-xs">{result.pinned?'Fingerprint matched':'Signer unconfirmed · Compare with a trusted fingerprint'}</p>
 <code className="block break-all text-xs">{result.fingerprint}</code>
 </>}
 </section></div>
 <p className="mt-5 max-w-3xl text-sm text-[var(--muted)]">Files stay in your browser. Recovery needs an earlier manifest and one intact copy of each block at its original offset. Insertions and deletions can shift blocks. A matching file can still contain unsafe content.</p>
 </div></main>
}