"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CipherDisplay } from "@/components/privacy/cipher-display";
import type { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";

type Answer = { text: string; model?: string; sources: { url: string; title: string }[]; searched: boolean };
export function AskComposer({ draft, onNitoModeChange }: { draft: ReturnType<typeof usePrivateDraft>; onNitoModeChange?: (enabled: boolean) => void }) {
  const [mode, setMode] = useState<"ask" | "search">("ask");
  const [nitoMode, setNitoMode] = useState(false);
  const [personalKey, setPersonalKey] = useState("");
  const personalNito = personalKey.trim().startsWith("z_sk_");
  const usePersonal = !!personalKey.trim() && !(mode === "search" && personalNito);
  const [answer, setAnswer] = useState<Answer>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function send() {
    if (controller.current || !draft.value.trim()) return;
    const request = new AbortController(); controller.current = request;
    setBusy(true); setError(""); setAnswer(undefined);
    try {
      let personalModel = "openrouter/auto";
      if (usePersonal && personalKey.trim().length < 10) throw new Error("Enter a valid personal API key, or clear it to use the included connection.");
      if (usePersonal && personalNito) {
        const catalogResponse = await fetch("/api/nito/models", { signal: request.signal });
        const catalog = await catalogResponse.json();
        if (!catalogResponse.ok || !catalog.models?.length) throw new Error("Confidential models are unavailable. Clear your key to use the included connection, or retry.");
        personalModel = catalog.models[0].id;
      }
      const response = await fetch(usePersonal ? "/api/inference" : "/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, signal: request.signal,
        body: JSON.stringify({ prompt: draft.value, webSearch: mode === "search", ...(usePersonal ? { apiKey: personalKey.trim(), provider: personalNito ? "nito" : "openrouter", model: personalModel } : {}) }) });
      const data = await response.json();
      if (request.signal.aborted) return;
      if (!response.ok) throw new Error(data.error || "Request failed. Please retry.");
      if (typeof data.text !== "string") throw new Error("No answer was returned. Please retry.");
      setAnswer({ text: data.text, model: data.model, sources: data.sources ?? [], searched: mode === "search" });
    } catch (e) { if (!request.signal.aborted) setError(e instanceof Error ? e.message : "Unable to connect. Please retry."); }
    finally { if (controller.current === request) { controller.current = null; setBusy(false); } }
  }
  return <div className="ask-composer">
    <div className="ask-composer__heading"><div><p className="eyebrow">ELLIPTIC CURVE LABS / INFERENCE</p><h2>Research terminal</h2><p>Explore encryption, audit a policy, or investigate an execution boundary.</p></div><Link href="/ask">Expand ↗</Link></div>
    <div className="ask-composer__modes" role="group" aria-label="Response mode">
      <button type="button" aria-pressed={mode === "ask"} disabled={busy} onClick={() => setMode("ask")}>Reason</button>
      <button type="button" aria-pressed={mode === "search"} disabled={busy} onClick={() => setMode("search")}>Research web</button>
      <button type="button" className="nito-mode-toggle" aria-pressed={nitoMode} onClick={() => { setNitoMode(!nitoMode); onNitoModeChange?.(!nitoMode); }}>Screen shield {nitoMode ? "on" : "off"}</button>
    </div>
    <label htmlFor="cipher-input" className="sr-only">Your question</label>
    {nitoMode ? <><input id="cipher-input" type="password" autoComplete="off" spellCheck={false} className="control ask-composer__input" maxLength={2000} value={draft.value} disabled={busy} onChange={e => draft.update(e.target.value)} placeholder="Type privately…" />{draft.value ? <CipherDisplay text={draft.value} label="Encrypted question" /> : null}</> : <textarea id="cipher-input" className="control ask-composer__input" rows={2} maxLength={2000} value={draft.value} disabled={busy} onChange={e => draft.update(e.target.value)} placeholder={mode === "search" ? "Investigate a research topic with source links…" : "Describe a cryptographic question or paste a policy to examine…"} />}
    {nitoMode ? <p className="nito-mode-note">Screen shield hides your question, answer, and sources on screen. Turn it off to read them. AI still receives readable text over HTTPS.</p> : null}

    <details className="ask-composer__suggestions"><summary>Research prompts</summary><div className="ask-composer__examples">{["Explain homomorphic inference and its limitations", "Compare signed capabilities with prompt-based policies", "Design a reproducible prompt injection experiment"].map(text => <button key={text} disabled={busy} onClick={() => draft.update(text)}>{text} ↗</button>)}</div></details>
    <PrivateDraft draft={draft} />
    <details className="ask-composer__connection"><summary>{personalKey ? "Personal key added · Manage" : "Connection settings"}</summary><label>Personal API key<input type="password" autoComplete="off" spellCheck={false} maxLength={512} className="control" placeholder="sk-or-… or z_sk_…" value={personalKey} disabled={busy} onChange={e => setPersonalKey(e.target.value)} /></label><div>{personalKey ? <button disabled={busy} onClick={() => setPersonalKey("")}>Clear key · Use included connection</button> : null}<span>Kept only in memory. Personal requests use your provider credits.</span></div>{personalNito ? <p>The connected provider handles inquiries with an available confidential model. Web search uses the included Elliptic Curve Labs connection.</p> : null}</details>
    <div className="ask-composer__submit"><p>{usePersonal ? "Send shares your question with your selected provider over HTTPS and uses your personal account credits." : mode === "search" ? "Search shares your question with our AI and search providers over HTTPS. No API key needed." : "Provider inference over HTTPS. Local draft encryption does not encrypt model computation."}</p>
      {busy ? <button className="button-secondary" onClick={() => { controller.current?.abort(); controller.current = null; setBusy(false); }}>Stop</button> : <button className="button-primary" disabled={!draft.value.trim()} onClick={() => void send()}>{mode === "search" ? "Research & cite" : "Run inquiry"} →</button>}
    </div>
    {busy ? <p role="status" className="ask-composer__status">{mode === "search" ? "Searching the web and preparing your answer…" : "Evaluating your inquiry…"}</p> : null}
    {error ? <p role="alert" className="ask-composer__status">{error}</p> : null}
    {answer ? <section className="ask-composer__answer" aria-label="AI answer" aria-live="polite"><div><h3>Answer</h3><button onClick={() => setAnswer(undefined)}>Clear answer</button></div><div>{nitoMode ? <CipherDisplay text={JSON.stringify({answer:answer.text,sources:answer.sources})} label="Encrypted answer" /> : <p className="ask-composer__response">{answer.text}</p>}</div>{!nitoMode && answer.sources.length ? <nav aria-label="Answer sources"><h4>Sources</h4>{answer.sources.map((source, i) => <a key={`${source.url}-${i}`} href={source.url} target="_blank" rel="noopener noreferrer">{i + 1}. {source.title} ↗</a>)}</nav> : !nitoMode && answer.searched ? <p>No source links were returned. Verify current facts independently.</p> : null}<p className="ask-composer__footnote">{answer.model || "Elliptic Curve Labs"} · Check claims against primary sources. Responses are not persisted.</p></section> : null}
  </div>;
}



