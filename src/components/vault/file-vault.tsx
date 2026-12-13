'use client';

import { useEffect, useRef, useState } from 'react';
import { encryptFile, decryptFile } from '@/lib/file-vault';

export function FileVault() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  function reset() {
    setFile(null); setPassword(''); setConfirm(''); setResult(null); setMessage('');
    if (input.current) input.current.value = '';
  }
  async function run() {
    if (!file || busy) return;
    if (mode === 'encrypt' && password !== confirm) { setMessage('Passwords do not match.'); return; }
    if (!crypto.subtle) { setMessage('Open Elliptic Curve Labs over HTTPS in a modern browser.'); return; }
    setBusy(true); setMessage(''); setResult(null);
    try {
      const output = mode === 'encrypt' ? { blob: await encryptFile(file, password), name: 'encrypted-file.encryptium' } : await decryptFile(file, password);
      setResult({ url: URL.createObjectURL(output.blob), name: output.name, size: output.blob.size });
      setPassword(''); setConfirm('');
      setMessage(mode === 'encrypt' ? 'Encrypted locally. Download your protected file.' : 'Authentication passed. Your original file is ready.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The file could not be processed.'); }
    finally { setBusy(false); }
  }
  const field = 'w-full min-w-0 rounded-lg border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-3 text-base outline-none focus:border-[var(--accent)]';
  return <div className="glass-panel rounded-xl p-5 sm:p-8">
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Vault operation">
      {(['encrypt', 'decrypt'] as const).map(value => <button key={value} disabled={busy} aria-pressed={mode === value} onClick={() => { reset(); setMode(value); }} className={mode === value ? 'button-primary' : 'button-secondary'}>{value === 'encrypt' ? 'Encrypt file' : 'Unlock file'}</button>)}
    </div>
    <div className="mt-5 rounded-lg border border-dashed border-[var(--line-strong)] p-5 text-center" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (!busy) { setFile(event.dataTransfer.files[0] ?? null); setResult(null); setMessage(''); } }}>
      <label htmlFor="vault-file" className="block text-sm">{mode === 'encrypt' ? 'Drop a file here or choose one' : 'Choose an Elliptic Curve Labs encrypted file'}</label>
      <input ref={input} id="vault-file" type="file" disabled={busy} accept={mode === 'decrypt' ? '.encryptium' : undefined} onChange={event => { setFile(event.target.files?.[0] ?? null); setResult(null); setMessage(''); }} className="mt-4 block w-full min-w-0 text-sm text-[var(--muted)] file:mr-3 file:rounded-md file:border-0 file:bg-[var(--surface)] file:px-3 file:py-2 file:text-[var(--text)]" />
      <p className="mt-3 break-all text-xs text-[var(--muted)]">{file ? `${file.name} · ${(file.size / 1024).toFixed(1)} KiB` : 'Any file type · Up to 25 MiB · No upload'}</p>
    </div>
    <form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); void run(); }}>
      <label className="block text-sm">{mode === 'encrypt' ? 'Create a strong password' : 'File password'}<input className={`${field} mt-2`} type="password" autoComplete="off" spellCheck={false} value={password} disabled={busy} onChange={event => setPassword(event.target.value)} minLength={mode === 'encrypt' ? 12 : 1} required placeholder={mode === 'encrypt' ? 'At least 12 characters. A long passphrase is best.' : 'Enter the password used to encrypt this file'} /></label>
      {mode === 'encrypt' && <label className="block text-sm">Confirm password<input className={`${field} mt-2`} type="password" autoComplete="off" value={confirm} disabled={busy} onChange={event => setConfirm(event.target.value)} required /></label>}
      <p className="text-xs leading-5 text-[var(--muted)]">{mode === 'encrypt' ? 'Keep your password safe and share it separately. Elliptic Curve Labs cannot recover a forgotten password.' : 'A wrong password or modified file will fail authentication. Decrypted files are downloaded, never opened automatically.'}</p>
      <button className="button-primary w-full disabled:opacity-40" disabled={!file || !password || busy}>{busy ? 'Processing on your device…' : mode === 'encrypt' ? 'Encrypt on this device' : 'Unlock on this device'}</button>
    </form>
    <p role="status" aria-live="polite" className="mt-4 break-words text-sm text-[var(--accent)]">{message}</p>
    {result && <a href={result.url} download={result.name} className="button-secondary mt-3 w-full">Download {mode === 'encrypt' ? 'encrypted' : 'original'} file · {(result.size / 1024).toFixed(1)} KiB</a>}
    <button type="button" onClick={reset} disabled={busy} className="mt-4 text-xs text-[var(--muted)] underline underline-offset-4">Clear file and password</button>
  </div>;
}
