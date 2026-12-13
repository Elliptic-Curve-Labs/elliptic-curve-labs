"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Wallet, X, SignOut } from "@phosphor-icons/react";
type Key = { toString(): string };
type SolanaProvider = {
  publicKey?: Key; connect(): Promise<{ publicKey: Key }>; disconnect(): Promise<void>;
  on?(event: string, handler: (key?: Key) => void): void;
  removeListener?(event: string, handler: (key?: Key) => void): void;
};
type WalletWindow = Window & { phantom?: { solana?: SolanaProvider }; solflare?: SolanaProvider; backpack?: { solana?: SolanaProvider } };
const options = [
  { id: "phantom", name: "Phantom", icon: "/brands/phantom.svg", url: "https://phantom.com", get: (w: WalletWindow) => w.phantom?.solana },
  { id: "solflare", name: "Solflare", icon: "/brands/solflare.png", url: "https://solflare.com", get: (w: WalletWindow) => w.solflare },
  { id: "backpack", name: "Backpack", icon: "/brands/backpack.ico", url: "https://backpack.app", get: (w: WalletWindow) => w.backpack?.solana },
];
export function WalletButton() {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [provider, setProvider] = useState<SolanaProvider>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const flight = useRef(false);
  useEffect(() => {
    if (!provider) return;
    const changed = (key?: Key) => setAddress(key?.toString() ?? "");
    const disconnected = () => { setAddress(""); setProvider(undefined); };
    provider.on?.("accountChanged", changed); provider.on?.("disconnect", disconnected);
    return () => { provider.removeListener?.("accountChanged", changed); provider.removeListener?.("disconnect", disconnected); };
  }, [provider]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; panel.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !flight.current) setOpen(false);
      if (e.key !== "Tab") return;
      const items = panel.current?.querySelectorAll<HTMLElement>("button:not(:disabled),a[href]");
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", key); trigger.current?.focus(); };
  }, [open]);
  async function run(action: () => Promise<void>) {
    if (flight.current) return;
    flight.current = true; setBusy(true); setError("");
    try { await action(); } catch (e) { setError(e instanceof Error ? e.message : "Wallet connection failed. Please try again."); }
    finally { flight.current = false; setBusy(false); }
  }
  return <>
    <button ref={trigger} className="button-secondary h-10 min-h-10 px-3 text-sm" aria-label="Connect Solana wallet" aria-expanded={open} onClick={() => {setError("");setOpen(true);}}><Wallet size={17}/><span className="max-sm:hidden">{address ? `${address.slice(0, 5)}…${address.slice(-4)}` : "Connect wallet"}</span></button>
    {open ? createPortal(<div className="modal-backdrop fixed inset-0 z-[80] grid place-items-center p-4" onMouseDown={e => { if (e.target === e.currentTarget && !busy) setOpen(false); }}>
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wallet-title" className="modal-glass w-full max-w-md rounded-xl p-6 outline-none">
        <div className="flex items-center justify-between gap-3"><div><p className="eyebrow">Solana only</p><h2 id="wallet-title" className="mt-2 text-2xl">Your wallet. Your workspace.</h2></div><button disabled={busy} aria-label="Close wallets" onClick={() => setOpen(false)}><X size={22}/></button></div>
        {address ? <div className="mt-6"><p className="break-all text-sm">{address}</p><a className="mt-4 block text-sm text-[var(--accent)]" href={`https://explorer.solana.com/address/${address}`} target="_blank" rel="noreferrer">View Solana account ↗</a><button disabled={busy} className="button-secondary mt-5 w-full" onClick={() => void run(async () => {await provider?.disconnect();setAddress("");setProvider(undefined);})}><SignOut/>Disconnect</button></div> : <div className="mt-6 space-y-3">{options.map(option => {
          const wallet = option.get(window as WalletWindow);
          const content = <><img src={option.icon} alt="" width={28} height={28} className="size-7 object-contain"/><span>{option.name}</span></>;
          return wallet ? <button key={option.id} disabled={busy} className="button-secondary w-full !justify-start" onClick={() => void run(async () => {const result = await wallet.connect();setProvider(wallet);setAddress(result.publicKey.toString());setOpen(false);})}>{content}{busy ? "…" : ""}</button> : <a key={option.id} className="button-secondary w-full !justify-start" href={option.url} target="_blank" rel="noreferrer">{content}<span className="ml-auto text-xs">Install ↗</span></a>;
        })}</div>}
        <p className="mt-5 text-xs leading-6 text-[var(--muted)]">Connect a Solana wallet. Inference uses your provider API account.</p>
        {error ? <p role="alert" className="mt-3 text-sm text-[var(--danger)]">{error}</p> : null}
      </div></div>, document.body) : null}
  </>;
}
