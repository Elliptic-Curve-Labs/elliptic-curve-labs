'use client';
import {useEffect,useRef,useState} from 'react';
import {quantumSigningKeys,signingFingerprint} from '@/lib/quantum-signatures';
import {verifyQuantumAck} from '@/lib/quantum-ack';
import {QuantumKeyBackup} from './quantum-key-backup';
import {field,DownloadText,useLocalAction} from './shared';
type Keys=ReturnType<typeof quantumSigningKeys>;
export function QuantumAck({capsule,onAcknowledge}:{capsule:string;onAcknowledge:(keys:Keys)=>Promise<string>}){
 const keys=useRef<Keys|null>(null);
 const [id,setId]=useState(''),[saved,setSaved]=useState<{capsule:string;receipt:string}|null>(null);
 const [original,setOriginal]=useState(''),[incoming,setIncoming]=useState(''),[expected,setExpected]=useState(''),[digest,setDigest]=useState('');
 const {busy,status,setStatus,act,copy}=useLocalAction();
 useEffect(()=>()=>{keys.current?.secretKey.fill(0);keys.current=null;},[]);
 const receipt=saved?.capsule===capsule&&capsule?saved.receipt:'';
 function invalidate(){setDigest('');setStatus('');}
 return <section id="delivery-receipts" className="glass-panel mt-6 rounded-xl p-5 sm:p-8">
 <p className="eyebrow">New · Quantum Delivery Receipts</p><h2 className="mt-3 text-2xl">Return a signed acknowledgement.</h2>
 <p className="mt-3 text-sm leading-6 text-[var(--muted)]">A portable ML-DSA-65 acknowledgement tied to the exact encrypted package. It records a signer’s claim of opening, not independent proof of delivery or reading. No message plaintext is included.</p>
 <div className="mt-6 grid gap-6 lg:grid-cols-2"><div className="min-w-0"><h3 className="text-lg">Recipient · create receipt</h3><p className="mt-2 text-sm text-[var(--muted)]">First open and verify a sealed message above. Generate or restore a separate acknowledgement signing key, and share its fingerprint independently with the sender.</p>
 <button disabled={busy||!!id} className="button-secondary mt-4 w-full disabled:opacity-40" onClick={()=>void act(async()=>{keys.current=quantumSigningKeys();setId(await signingFingerprint(keys.current.publicKey));setSaved(null);setStatus('Acknowledgement key generated locally.');})}>Generate acknowledgement key</button>
 {id&&<><label className="mt-4 block text-sm">Acknowledgement key fingerprint<input readOnly className={`${field} font-mono text-xs`} value={id}/></label><button className="button-secondary mt-3 w-full" onClick={()=>void copy(id)}>Copy acknowledgement fingerprint</button></>}
 <button disabled={busy||!id||!capsule} className="button-primary mt-4 w-full disabled:opacity-40" onClick={()=>void act(async()=>{setSaved(null);const receipt=await onAcknowledge(keys.current!);setSaved({capsule,receipt});setStatus('Acknowledgement signed. Send this receipt back to the sender.');})}>Sign delivery receipt</button>
 {!capsule&&<p className="mt-2 text-xs text-[var(--muted)]">Unlocks after successful decryption and sender verification above.</p>}
 {receipt&&<><label className="mt-4 block text-sm">Signed delivery receipt<textarea readOnly value={receipt} className={`${field} min-h-32 font-mono text-xs`}/></label><button className="button-secondary my-3 w-full" onClick={()=>void copy(receipt)}>Copy delivery receipt</button><DownloadText key={receipt} text={receipt} name="encryptium-quantum-ack.json" label="delivery receipt"/></>}
 <QuantumKeyBackup key={id} kind="ML-DSA-65" hasKey={!!id} busy={busy} getKeys={()=>keys.current} onRestore={async k=>{keys.current=k;setId(await signingFingerprint(k.publicKey));setSaved(null);}} act={act} setStatus={setStatus}/>
 </div><div className="min-w-0"><h3 className="text-lg">Sender · verify receipt</h3><label className="mt-4 block text-sm">Expected acknowledgement fingerprint<input disabled={busy} value={expected} maxLength={64} className={`${field} font-mono text-xs`} onChange={e=>{setExpected(e.target.value);invalidate();}}/></label><p className="mt-2 text-xs text-[var(--muted)]">Trust this key through an independent channel. It is distinct from the recipient encryption key.</p>
 <label className="mt-4 block text-sm">Original encrypted package<textarea disabled={busy} value={original} maxLength={30000} className={`${field} min-h-28 font-mono text-xs`} onChange={e=>{setOriginal(e.target.value);invalidate();}}/></label><label className="mt-4 block text-sm">Delivery receipt to verify<textarea disabled={busy} value={incoming} maxLength={120000} className={`${field} min-h-28 font-mono text-xs`} onChange={e=>{setIncoming(e.target.value);invalidate();}}/></label>
 <button disabled={busy||!original||!incoming||!expected} className="button-primary mt-4 w-full disabled:opacity-40" onClick={()=>void act(async()=>{invalidate();const r=await verifyQuantumAck(incoming,original,expected);setDigest(r.digest);setStatus('Signature and exact package match. This verifies the acknowledgement claim, not actual reading or delivery time.');})}>Verify delivery receipt</button>
 {digest&&<div className="mt-4"><p className="text-sm text-[var(--accent)]">Acknowledgement signature and package verified</p><p className="mt-2 break-all font-mono text-xs">SHA-384: {digest}</p></div>}
 <p className="mt-4 text-xs leading-6 text-[var(--muted)]">Keep the original JSON formatting. Reformatting changes its digest. Receipts are unencrypted and reveal key fingerprints and a ciphertext digest. No trusted timestamp, replay prevention, or proof that a human read the message.</p></div></div>
 <p role="status" aria-live="polite" className="mt-5 text-sm text-[var(--accent)]">{status}</p><button disabled={busy} className="mt-4 text-xs underline" onClick={()=>{keys.current?.secretKey.fill(0);keys.current=null;setId('');setSaved(null);setOriginal('');setIncoming('');setExpected('');invalidate();setStatus('Receipt workspace cleared. Downloaded and clipboard copies remain.');}}>Clear receipts and acknowledgement key</button>
 </section>;
}
