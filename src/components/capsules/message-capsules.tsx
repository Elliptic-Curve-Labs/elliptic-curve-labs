'use client';
import { useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { decryptMessage, encryptMessage, MAX_CAPSULE_LENGTH, MAX_MESSAGE_BYTES } from '@/lib/message-capsules';

export function MessageCapsules() {
  const [mode, setMode] = useState<'encrypt' | 'unlock'>('encrypt');
  const [input, setInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState(false);
  const size = new TextEncoder().encode(input).length;
  function clear() { setInput(''); setPassword(''); setConfirmation(''); setOutput(''); setStatus(''); setQr(false); }
  async function submit() {
    if (busy) return;
    setOutput(''); setStatus(''); setQr(false);
    if (mode === 'encrypt' && password !== confirmation) { setStatus('Passwords do not match.'); return; }
    if (!globalThis.crypto?.subtle) { setStatus('Use a modern browser over HTTPS.'); return; }
    setBusy(true);
    try {
      const result = mode === 'encrypt' ? await encryptMessage(input, password) : await decryptMessage(input, password);
      setOutput(result); setPassword(''); setConfirmation(''); setInput('');
      setStatus(mode === 'encrypt' ? 'Capsule ready. Share the password separately.' : 'Authentication passed. Your message is unlocked.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Unable to process this message.'); }
    finally { setBusy(false); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(output); setStatus(mode === 'encrypt' ? 'Encrypted capsule copied.' : 'Decrypted message copied. Your clipboard now contains plaintext.'); }
    catch { setStatus('Clipboard access is unavailable. Select the result and copy it manually.'); }
  }
  const field = 'mt-2 w-full min-w-0 rounded-lg border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-3 text-base outline-none focus:border-[var(--accent)]';
  return <div className="glass-panel min-w-0 rounded-xl p-5 sm:p-8">
    <Link href="/keys" className="button-secondary mb-4 w-full">Encrypt for recipient · Use public keys ↗</Link>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Message operation">{(['encrypt', 'unlock'] as const).map(value => <button key={value} disabled={busy} aria-pressed={mode === value} className={mode === value ? 'button-primary' : 'button-secondary'} onClick={() => { clear(); setMode(value); }}>{value === 'encrypt' ? 'Encrypt message' : 'Unlock capsule'}</button>)}</div>
    <form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); void submit(); }}>
      <label className="block text-sm">{mode === 'encrypt' ? 'Private message' : 'Encrypted capsule'}<textarea className={`${field} min-h-36 resize-y`} autoComplete="off" autoCorrect="off" spellCheck={false} disabled={busy} required maxLength={mode === 'encrypt' ? MAX_MESSAGE_BYTES : MAX_CAPSULE_LENGTH} value={input} onChange={event => { setInput(event.target.value); setOutput(''); setQr(false); }} placeholder={mode === 'encrypt' ? 'Write something worth keeping private…' : 'ENCRYPTIUM-MSG1.…'} /></label>
      <p className="text-xs text-[var(--muted)]">{mode === 'encrypt' ? `${size.toLocaleString()} / 16,384 bytes · Encrypted locally` : 'Paste the complete capsule, including its prefix.'}</p>
      <label className="block text-sm">Password<input className={field} type="password" autoComplete="off" disabled={busy} required minLength={mode === 'encrypt' ? 12 : 1} value={password} onChange={event => setPassword(event.target.value)} placeholder="Use a long, unique passphrase" /></label>
      {mode === 'encrypt' && <label className="block text-sm">Confirm password<input className={field} type="password" autoComplete="off" disabled={busy} required value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label>}
      <p className="text-xs leading-5 text-[var(--muted)]">No password recovery. Share the password through a separate channel. Anyone with the capsule and password can read and copy the message.</p>
      <button className="button-primary w-full disabled:opacity-40" disabled={busy || !input || !password || (mode === 'encrypt' && size > MAX_MESSAGE_BYTES)}>{busy ? 'Processing on your device…' : mode === 'encrypt' ? 'Create encrypted capsule' : 'Unlock on this device'}</button>
    </form>
    <p role="status" aria-live="polite" className="mt-4 text-sm text-[var(--accent)]">{status}</p>
    {output && <div className="mt-4 space-y-3"><label className="block text-sm">{mode === 'encrypt' ? 'Your encrypted capsule' : 'Decrypted message'}<textarea readOnly value={output} spellCheck={false} className={`${field} min-h-32 break-all font-mono text-sm`} /></label><button onClick={() => void copy()} className="button-secondary w-full">{mode === 'encrypt' ? 'Copy capsule' : 'Copy message'}</button>{mode === 'encrypt' && (output.length <= 900 ? <><button onClick={() => setQr(!qr)} className="button-secondary w-full">{qr ? 'Hide QR code' : 'Show encrypted QR code'}</button>{qr && <div className="mx-auto max-w-[320px] rounded-lg bg-white p-4"><QRCodeSVG value={output} size={288} level="M" marginSize={4} className="h-auto w-full" title="Encrypted message capsule" /><p className="mt-2 text-center text-xs text-black">Scan to copy the capsule, then paste it into Elliptic Curve Labs. Password is not included.</p></div>}</> : <p className="text-xs text-[var(--muted)]">This capsule is too long for a readable QR code. Use Copy capsule instead.</p>)}</div>}
    <button disabled={busy} onClick={clear} className="mt-5 text-xs text-[var(--muted)] underline underline-offset-4">Clear workspace</button>
    <p className="mt-2 text-xs leading-5 text-[var(--muted)]">Clearing this workspace does not erase copies already saved or placed on your clipboard.</p>
  </div>;
}
