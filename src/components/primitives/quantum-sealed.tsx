'use client';
import {useEffect, useRef, useState} from 'react';
import {encode, fingerprint, quantumKeys} from '@/lib/quantum-capsule';
import {quantumSigningKeys} from '@/lib/quantum-signatures';
import {openSignedQuantum, sealSignedQuantum} from '@/lib/quantum-sealed';
import {QuantumAck} from './quantum-ack';
import {acknowledgeQuantum} from '@/lib/quantum-ack';
import {QuantumKeyBackup} from './quantum-key-backup';
import {DownloadText, field, useLocalAction} from './shared';

export function QuantumSealed() {
  const receiver = useRef<ReturnType<typeof quantumKeys> | null>(null);
  const signer = useRef<ReturnType<typeof quantumSigningKeys> | null>(null);
  const [mode, setMode] = useState<'send'|'receive'>('send');
  const [senderId, setSenderId] = useState(''), [receiverId, setReceiverId] = useState('');
  const [publicKey, setPublicKey] = useState(''), [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState(''), [expected, setExpected] = useState('');
  const [incoming, setIncoming] = useState(''), [output, setOutput] = useState(''), [verified, setVerified] = useState('');
  const {busy, status, setStatus, act, copy} = useLocalAction();
  useEffect(() => () => {receiver.current?.secretKey.fill(0); signer.current?.secretKey.fill(0); receiver.current=null; signer.current=null;}, []);
  function invalidate(){setOutput('');setVerified('');setStatus('');}
  function clear(){receiver.current?.secretKey.fill(0);signer.current?.secretKey.fill(0);receiver.current=null;signer.current=null;setSenderId('');setReceiverId('');setPublicKey('');setRecipient('');setMessage('');setExpected('');setIncoming('');invalidate();setStatus('Workspace cleared. Downloaded backups and clipboard copies remain.');}
  const sending = mode === 'send';
  return <><section className="glass-panel mt-6 rounded-xl p-5 sm:p-8">
    <div className="grid grid-cols-2 gap-2">{(['send','receive'] as const).map(value=><button key={value} disabled={busy} aria-pressed={mode===value} className={mode===value?'button-primary':'button-secondary'} onClick={()=>{setMode(value);invalidate();}}>{value==='send'?'Sign & encrypt':'Decrypt & verify'}</button>)}</div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="min-w-0">
        <h2 className="text-xl">{sending?'Your sender key':'Your recipient key'}</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{sending?'Share your sender fingerprint through a trusted channel. Generate a signing key or restore an encrypted ML-DSA-65 backup below.':'Share your public recipient key through a trusted channel. Generate a key or restore an encrypted ML-KEM-768 backup below.'}</p>
        <button className="button-primary mt-4 w-full disabled:opacity-40" disabled={busy||!!(sending?senderId:receiverId)} onClick={()=>void act(async()=>{if(sending){signer.current=quantumSigningKeys();setSenderId(await fingerprint(signer.current.publicKey));}else{receiver.current=quantumKeys();setReceiverId(await fingerprint(receiver.current.publicKey));setPublicKey(encode(receiver.current.publicKey));}setStatus('Key generated locally. Back it up before leaving.');})}>{sending?'Generate sender key':'Generate recipient key'}</button>
        {(sending?senderId:receiverId)&&<><p className="mt-4 text-xs">{sending?'Sender':'Recipient'} fingerprint · SHA-256</p><p className="mt-2 break-all font-mono text-xs">{sending?senderId:receiverId}</p><button className="button-secondary mt-3 w-full" onClick={()=>void copy(sending?senderId:receiverId)}>Copy fingerprint</button></>}
        {!sending&&publicKey&&<label className="mt-4 block text-sm">Public recipient key<textarea readOnly className={`${field} min-h-28 font-mono text-xs`} value={publicKey}/><button className="button-secondary mt-3 w-full" onClick={()=>void copy(publicKey)}>Copy public key</button></label>}
        {sending?<><label className="mt-4 block text-sm">Recipient public key<textarea disabled={busy} className={`${field} min-h-24 font-mono text-xs`} maxLength={2000} value={recipient} onChange={e=>{setRecipient(e.target.value);invalidate();}}/></label><label className="mt-4 block text-sm">Private message<textarea disabled={busy} className={`${field} min-h-28`} maxLength={512} value={message} onChange={e=>{setMessage(e.target.value);invalidate();}}/></label><p className="mt-2 text-xs text-[var(--muted)]">Up to 512 UTF-8 bytes. Recipient binding is included in the signature.</p></>:<><label className="mt-4 block text-sm">Expected sender fingerprint<input disabled={busy} className={`${field} font-mono text-xs`} maxLength={64} value={expected} onChange={e=>{setExpected(e.target.value);invalidate();}}/></label><p className="mt-2 text-xs text-[var(--muted)]">Obtain this independently from the sender, not from an unknown package.</p><label className="mt-4 block text-sm">Incoming sealed message<textarea disabled={busy} className={`${field} min-h-40 font-mono text-xs`} maxLength={30000} value={incoming} onChange={e=>{setIncoming(e.target.value);invalidate();}}/></label></>}
        <button className="button-primary mt-4 w-full disabled:opacity-40" disabled={busy||(sending?(!senderId||!recipient||!message):(!receiverId||!incoming||!expected))} onClick={()=>void act(async()=>{invalidate();if(sending){setOutput(await sealSignedQuantum(recipient,message,signer.current!));setMessage('');setStatus('Signed and encrypted locally. Share the sealed package.');}else{setVerified(await openSignedQuantum(incoming,receiver.current!,expected));setStatus('Decrypted. Sender signature and intended recipient verified.');}})}>{busy?'Processing locally…':sending?'Seal signed message':'Open & verify sender'}</button>
      </div>
      <div className="min-w-0"><p className="eyebrow">ML-DSA-65 · ML-KEM-768 · AES-256-GCM</p><p className="mt-3 text-sm leading-6 text-[var(--muted)]">The signature stays inside the encrypted capsule. Opening checks the expected sender key and signed recipient binding before displaying the message.</p>{output&&<><label className="mt-4 block text-sm">Sealed message package<textarea readOnly className={`${field} min-h-48 font-mono text-xs`} value={output}/></label><button className="button-secondary my-3 w-full" onClick={()=>void copy(output)}>Copy sealed package</button><DownloadText key={output} text={output} name="encryptium-quantum-sealed.json" label="sealed message"/></>}{verified&&<label className="mt-4 block text-sm">Verified private message<textarea readOnly className={`${field} min-h-40`} value={verified}/></label>}</div>
    </div>
    {sending?<QuantumKeyBackup key={`sender-${senderId}`} kind="ML-DSA-65" hasKey={!!senderId} busy={busy} getKeys={()=>signer.current} onRestore={async keys=>{signer.current=keys;setSenderId(await fingerprint(keys.publicKey));invalidate();}} act={act} setStatus={setStatus}/>:<QuantumKeyBackup key={`recipient-${receiverId}`} kind="ML-KEM-768" hasKey={!!receiverId} busy={busy} getKeys={()=>receiver.current} onRestore={async keys=>{receiver.current=keys;setReceiverId(await fingerprint(keys.publicKey));setPublicKey(encode(keys.publicKey));invalidate();}} act={act} setStatus={setStatus}/>}
    <p role="status" aria-live="polite" className="mt-5 break-words text-sm text-[var(--accent)]">{status}</p><button disabled={busy} className="mt-4 text-xs underline" onClick={clear}>Clear workspace and destroy session keys</button>
    <p className="mt-5 text-xs leading-6 text-[var(--muted)]">Experimental composition of post-quantum primitives, not independently audited or FIPS validated. Verifies keys, not real-world identity. No replay prevention, trusted timestamp or forward secrecy. Messages and keys are processed locally. Browser compromise can expose secrets; complete JavaScript memory erasure is not guaranteed.</p>
  </section><QuantumAck key={receiverId} capsule={verified?incoming:''} onAcknowledge={async keys=>{if(!receiver.current||!verified)throw new Error('Open and verify a sealed message first.');return acknowledgeQuantum(incoming,receiver.current,expected,keys);}}/></>;
}
