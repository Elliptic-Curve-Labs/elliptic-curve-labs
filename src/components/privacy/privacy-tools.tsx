"use client";
import { useRef, useState } from 'react';
import { Copy, DownloadSimple, Key, LockKey, ShieldCheck, UploadSimple } from '@phosphor-icons/react';
import { generateSecret, MAX_VAULT_FILE, openNote, sealNote } from '@/lib/privacy-tools';
const tools = [{ id: 'vault', name: 'Lock a note', icon: LockKey }, { id: 'secret', name: 'Create a secret', icon: Key }] as const;
type Tool = typeof tools[number]['id'];
export function PrivacyTools() {
  const [active, setActive] = useState<Tool>('vault');
  const [text, setText] = useState(''), [output, setOutput] = useState('');
  const [password, setPassword] = useState(''), [file, setFile] = useState(''), [fileName, setFileName] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [secret, setSecret] = useState(''), [status, setStatus] = useState(''), [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const flight = useRef(false), upload = useRef<HTMLInputElement>(null);
  function clear() { setConfirmation(''); setText(''); setOutput(''); setPassword(''); setFile(''); setFileName(''); setSecret(''); setStatus(''); setError(''); if(upload.current) upload.current.value = ''; }
  function encryptValue(value: string) {
    clear(); setText(value); setActive('vault');
    setStatus('Ready to encrypt. Choose a separate passphrase to protect this content.');
    requestAnimationFrame(() => document.getElementById('privacy-password')?.focus());
  }
  async function copy(value: string) { try { await navigator.clipboard.writeText(value); setStatus('Copied. Your device clipboard now contains this text.'); setError(''); } catch { setError('Clipboard unavailable. Select the text and copy it manually.'); } }
  async function vault(unlock: boolean) {
    if (flight.current) return;
    flight.current = true; setBusy(true); setError(''); setStatus(''); setOutput('');
    try {
      if (unlock) { setOutput(await openNote(file, password)); setPassword(''); setStatus('Note unlocked in this tab. Clear it when you are finished.'); }
      else {
        if (password !== confirmation) throw new Error('Passphrases do not match.');
        const sealed = await sealNote(text, password);
        const url = URL.createObjectURL(new Blob([sealed], { type: 'application/json' }));
        const link = document.createElement('a'); link.href = url; link.download = 'Elliptic-Curve-Labs-encrypted-note.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        setText(''); setPassword(''); setConfirmation(''); setStatus('Encrypted file exported. Note and passphrase cleared from this form.');
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'This operation could not finish.'); }
    finally { flight.current = false; setBusy(false); }
  }
  return <section id="privacy-tools" className="shell privacy-tools" aria-labelledby="privacy-tools-title">
    <div className="privacy-explorer__heading"><div><p className="eyebrow">Your privacy toolkit</p><h2 id="privacy-tools-title">Authenticated encryption. Local control.</h2></div><p>AES-256-GCM note encryption and cryptographically secure secret generation. Processing stays in this browser.</p></div>
    <div className="privacy-tools__frame">
      <div className="privacy-tools__toolbar"><div className="privacy-tools__switch" role="group" aria-label="Choose a privacy tool">{tools.map(({id,name,icon:Icon}) => <button key={id} type="button" aria-pressed={active === id} disabled={busy} onClick={() => {clear();setActive(id);}}><Icon size={17} weight="light" aria-hidden="true"/>{name}</button>)}</div><span className="privacy-tools__local"><ShieldCheck size={14} aria-hidden="true"/>In your browser</span></div>
      <div className="privacy-tools__body">
        {active === 'vault' ? <><div className="privacy-tools__intro"><h3>Encrypted state. Portable ciphertext.</h3><p>Export a password-encrypted file, then import it here to unlock. Use a unique, strong passphrase of at least 12 characters. Keep it separately: there is no recovery if you lose it.</p></div><div className="privacy-tools__columns"><label htmlFor="privacy-note">{file ? 'Unlocked note' : 'Your note'}<textarea id="privacy-note" className="control" rows={5} maxLength={20000} autoComplete="off" spellCheck={false} readOnly={!!file} value={file ? output : text} placeholder={file ? 'Unlock to reveal your note.' : 'Write a note to encrypt…'} onChange={e=>setText(e.target.value)} disabled={busy}/></label><div className="privacy-tools__vault"><label htmlFor="privacy-password">Passphrase<input id="privacy-password" type="password" className="control" autoComplete="new-password" maxLength={256} value={password} disabled={busy} onChange={e=>{setPassword(e.target.value);setError('');}} placeholder="At least 12 characters"/></label>{!file ? <label className="mt-3" htmlFor="privacy-confirm">Confirm passphrase<input id="privacy-confirm" type="password" className="control" autoComplete="new-password" maxLength={256} value={confirmation} disabled={busy} onChange={e=>setConfirmation(e.target.value)} placeholder="Enter the same passphrase"/></label> : null}<p>AES-256-GCM · PBKDF2-SHA256<br/>The exported file contains ciphertext, never your passphrase.</p><label className="privacy-tools__upload"><UploadSimple size={16}/> {fileName || 'Import an encrypted note'}<input ref={upload} type="file" accept=".json,application/json" disabled={busy} onChange={async e=>{const f=e.target.files?.[0];if(!f)return;setError('');setOutput('');setStatus('');if(f.size>MAX_VAULT_FILE){setError('Choose a Elliptic Curve Labs note file smaller than 130 KB.');e.target.value='';return;}try{const content=await f.text();setFile(content);setFileName(f.name);setText('');setPassword('');}catch{setError('The file could not be read.');}}}/></label></div></div><div className="privacy-tools__actions"><button className="button-primary" disabled={busy || (file ? !password : !text.trim() || password.length<12 || password!==confirmation)} onClick={()=>void vault(!!file)}>{file ? <LockKey size={15}/> : <DownloadSimple size={15}/>} {busy ? (file ? 'Unlocking…' : 'Encrypting…') : file ? 'Unlock note' : 'Encrypt & export'}</button>{file && output ? <button className="button-secondary" onClick={()=>void copy(output)}><Copy size={15}/>Copy note</button> : null}<button disabled={busy} className="privacy-tools__clear" onClick={clear}>Clear & start over</button></div></> : null}
        {active === 'secret' ? <><div className="privacy-tools__intro"><h3>Cryptographically generated secrets.</h3><p>Create a 128-bit random secret for a note passphrase or another compatible tool. Save it in your password manager; Elliptic Curve Labs does not store or recover it.</p></div><label htmlFor="privacy-secret" className="privacy-tools__secret">Your generated secret<input id="privacy-secret" className="control" readOnly value={secret} placeholder="Generate a secret to begin" autoComplete="off" spellCheck={false}/></label><div className="privacy-tools__actions"><button className="button-primary" onClick={()=>{try{setSecret(generateSecret());setStatus('New secret generated in your browser.');setError('');}catch(e){setError(e instanceof Error ? e.message : 'Generation unavailable.');}}}>{secret ? 'Generate another' : 'Generate secret'}</button><button className="button-secondary" disabled={!secret} onClick={()=>void copy(secret)}><Copy size={15}/>Copy secret</button><button className="button-secondary" disabled={!secret} onClick={()=>encryptValue(secret)}><LockKey size={15}/>Encrypt secret</button><button className="privacy-tools__clear" onClick={clear}>Clear secret</button></div></> : null}
        <p role={error ? 'alert' : 'status'} className="privacy-tools__status">{error || status}</p>
      </div>
      <div className="privacy-tools__footer">These tools do not send your input to a server. Switching tools clears the form. Encryption actions carry the selected text into Lock a note. Downloads and clipboard copies stay on your device.</div>
    </div>
  </section>;
}
