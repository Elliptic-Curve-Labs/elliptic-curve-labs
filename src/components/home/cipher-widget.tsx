"use client";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { AskComposer } from "./ask-composer";
import { useRef, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { cipherRoundTrip } from "@/lib/cipher";
export function CipherWidget() {
  const privateDraft = usePrivateDraft("cipher-lab");
  const { value: input } = privateDraft;
  const [result, setResult] = useState<{ ciphertext: string; decoded: string }>();
  const [busy, setBusy] = useState(false);
  const [nitoMode, setNitoMode] = useState(false);
  const [error, setError] = useState("");
  const flight = useRef(false);
  async function transform() {
    if (flight.current || !input.trim()) return;
    flight.current = true; setBusy(true); setError(""); setResult(undefined);
    try { setResult(await cipherRoundTrip(input)); }
    catch { setError("Encryption could not run in this browser. Please use a secure HTTPS connection."); }
    finally { flight.current = false; setBusy(false); }
  }
  return <section id="cipher-lab" className="cipher-widget scroll-mt-32" aria-label="Elliptic Curve Labs cipher lab">
    <AskComposer draft={privateDraft} onNitoModeChange={setNitoMode} />
    {!nitoMode ? <details className="cipher-widget__try"><summary>Test local encryption <ArrowRight size={14}/></summary><div className="pt-4"><p className="text-xs text-[var(--muted)]">Run an AES-GCM round trip locally. Inspect ciphertext and verify the recovered input without sending a model request.</p><button className="button-secondary mt-3" disabled={busy || !input.trim()} onClick={() => void transform()}>{busy ? "Transforming…" : "Encrypt & verify"}</button>{error ? <p role="alert" className="mt-3 text-sm">{error}</p> : null}{result && result.decoded === input ? <div className="mt-4 grid gap-4 text-xs" aria-live="polite"><div><p className="eyebrow">Encrypted payload</p><p className="data mt-2 break-all text-[var(--accent)]">{result.ciphertext}</p></div><div><p className="eyebrow">Recovered input</p><p className="mt-2 whitespace-pre-wrap break-words">{result.decoded}</p></div></div> : null}</div></details> : null}

  </section>;
}




