"use client";
import { useState } from "react";
import { PublicKey } from "@solana/web3.js";

const example = "6x5SYnLroiN7WYq8NQYU9KHcH4YjpBbwpUfVu3EB7ieH";
const mint = new PublicKey("So11111111111111111111111111111111111111112");
const token = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const associated = new PublicKey("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");

function inspect(text: string) {
  try {
    const address = new PublicKey(text.trim());
    const [ata,bump] = PublicKey.findProgramAddressSync(
      [address.toBytes(), token.toBytes(), mint.toBytes()], associated
    );
    return {on: PublicKey.isOnCurve(address.toBytes()), ata: ata.toBase58(), bump};
  } catch { return null; }
}

export function CurveCheck() {
  const [input,setInput] = useState(example);
  const result = inspect(input);
  return <section id="curve-check" className="glass-panel mb-5 scroll-mt-28 p-5 text-left sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label className="eyebrow flex items-center gap-2" htmlFor="curve-key"><img src="/brands/solana.svg" width="16" height="16" alt=""/>Solana address · Ed25519</label>
      <button type="button" className="text-xs text-[var(--accent)]" onClick={()=>setInput(example)}>Load base point ↗</button>
    </div>
    <input className="control mono mt-3 w-full text-sm" id="curve-key" spellCheck={false} autoComplete="off" placeholder="Paste a public Solana address" value={input} onFocus={e=>e.currentTarget.select()} onChange={e=>setInput(e.target.value)}/>
    <div aria-live="polite" className="mt-4 text-sm text-[var(--muted)]">
      {result ? <div className="grid gap-4 sm:grid-cols-2">
        <div><strong className="text-[var(--accent)]">{result.on ? "On curve" : "Off curve"}</strong>
        <p className="mt-1">{input.trim()===example ? "Ed25519 base point for demonstration only. Never send funds here." : result.on ? "These bytes encode a curve point. Ownership is unverified." : "No Ed25519 private key corresponds to this address. Its origin is unverified."}</p></div>
        <div className="min-w-0"><strong className="text-[var(--text)]">Wrapped SOL account · Bump {result.bump}</strong>
        <p className="mono mt-1 break-all text-xs">{result.ata}</p>
        <button type="button" className="mt-2 text-xs text-[var(--accent)]" onClick={()=>setInput(result.ata)}>Inspect derived address →</button></div>
      </div> : "Enter a base58 Solana public address (32 bytes)."}
    </div>
    <p className="mt-3 text-xs text-[var(--faint)]">Local derivation only. The associated token account is off curve and may not exist on-chain.</p>
  </section>
}
