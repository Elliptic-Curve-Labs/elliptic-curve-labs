"use client";
import { createContext, useContext, useState } from "react";
import Link from "next/link";
const Context = createContext({key: "", setKey: (_value: string) => {}});
export function NitoConnectionProvider({children}: {children: React.ReactNode}) {
 const [key,setKey] = useState("");
 return <Context.Provider value={{key,setKey}}>{children}</Context.Provider>;
}
export const useNitoConnection = () => useContext(Context);
export function NitoConnectionCard() {
 const {key,setKey} = useNitoConnection();
 const [draft,setDraft] = useState("");
 const [error,setError] = useState("");
 return <section className="glass-panel rounded-xl p-5" aria-label="Inference API connection"><p className="eyebrow">Inference connection</p><h2 className="mt-3 text-2xl">Your key to confidential inference.</h2><p className="mt-3 text-sm leading-6 text-[var(--muted)]">Create a key in your provider developer account, then add it here for this tab. Clear it anytime. Refreshing clears the key.</p>
 {key ? <div className="mt-4 flex flex-wrap items-center gap-3"><span className="text-sm text-[var(--accent)]">Key added for this session</span><button className="button-secondary" onClick={() => {setKey("");setDraft("");}}>Clear key</button></div> : <form className="mt-4" onSubmit={e => {e.preventDefault();if(!draft.trim().startsWith("z_sk_") || draft.trim().length < 10){setError("Enter a provider API key beginning with z_sk_.");return;}setKey(draft.trim());setDraft("");setError("");}}><label className="text-sm">Provider API key<input type="password" maxLength={512} autoComplete="off" spellCheck={false} className="control mt-2 w-full px-3" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="z_sk_…"/></label><div className="mt-3 flex flex-wrap gap-3"><button className="button-primary" disabled={!draft.trim()}>Add key to session</button><a href="https://app.trynito.ai/api" target="_blank" rel="noopener noreferrer" className="button-secondary">Get a provider API key ↗</a></div>{error ? <p role="alert" className="mt-3 text-sm">{error}</p> : null}</form>}
 <p className="mt-4 text-xs leading-6 text-[var(--muted)]">Provider account credits fund text requests. Requests pass through this site’s server to the confidential provider API. Keys are not saved to browser storage.</p></section>;
}
export function NitoAccess() {
 const {key} = useNitoConnection();
 return <div className="shell flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] py-3 text-xs"><span className="text-[var(--muted)]">Confidential text · encrypted local drafts · your provider choice</span><Link href="/connections" className="text-[var(--accent)]">{key ? "provider key added · Manage" : "Connect inference provider / Get API key"} →</Link></div>;
}
