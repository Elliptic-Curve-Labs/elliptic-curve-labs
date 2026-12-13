"use client";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";

import { useId, useState } from "react";
import { ArrowRight, SlidersHorizontal, SpinnerGap } from "@phosphor-icons/react";
import Link from "next/link";
import { calculateRoute } from "@/lib/api/client";
import type { RouteResult, RoutingMode, Task } from "@/lib/domain/types";
import { formatPrice } from "@/lib/utils";
import { ModelMark } from "@/components/model/model-mark";
import { StatusChip } from "@/components/model/status-chip";

const examples = [["Debug code", "Debug this TypeScript API"], ["Research", "Research a public company"], ["Reasoning", "Reason through a proof"]] as const;

export function RouteFinder({ compact = false }: { compact?: boolean }) {
  const promptId = useId();
  const privateDraft = usePrivateDraft("model-router", "");
  const { value: prompt, update: setPrompt } = privateDraft;
  const [task, setTask] = useState<Task | "auto">("auto");
  const [mode, setMode] = useState<RoutingMode>("auto");
  const [budget, setBudget] = useState("");
  const [result, setResult] = useState<RouteResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function findRoute() {
    setLoading(true);
    setError(null);
    try {
      const parsedBudget = budget.trim() === "" ? null : Number(budget);
      if (parsedBudget !== null && (!Number.isFinite(parsedBudget) || parsedBudget <= 0)) throw new Error("Enter a positive USD budget.");
      setResult(await calculateRoute({ prompt, task, budgetUsdg: parsedBudget, mode, requiredContext: null, requiredCapabilities: [] }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Route calculation failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={`api-selector ${compact ? "api-selector--compact" : ""}`} aria-label="API selector">
      <form onSubmit={event => { event.preventDefault(); if (!loading && prompt.trim()) void findRoute(); }}>
        <label htmlFor={promptId} className="api-selector__label">Choose a model for your workflow</label>
        <div className="api-selector__prompt">
          <input id={promptId} value={prompt} onChange={event => setPrompt(event.target.value)}
            placeholder="What do you want to reason through, research, or create?" autoComplete="off" maxLength={8000} />
          <button type="submit" disabled={loading || !prompt.trim()} className="button-primary">
            {loading ? <SpinnerGap size={16} className="animate-spin" /> : null}
            {loading ? "Searching…" : "Find model"}<ArrowRight size={15} />
          </button>
        </div>
        <PrivateDraft draft={privateDraft} />
        <div className="api-selector__tools">
          <div className="api-selector__examples"><span>Try</span>{examples.map(([label,value]) => <button key={label} type="button" onClick={() => setPrompt(value)}>{label}</button>)}</div>
          <details className="api-selector__filters">
            <summary><SlidersHorizontal size={14} />Preferences</summary>
            <div className="api-selector__options">
              <label>Task<select aria-label="Task" value={task} onChange={event => setTask(event.target.value as Task | "auto")} className="control"><option value="auto">Auto-detect</option><option value="coding">Coding</option><option value="reasoning">Reasoning</option><option value="research">Research</option><option value="vision">Vision</option><option value="chat">Chat</option></select></label>
              <label>Preference<select aria-label="Preference" value={mode} onChange={event => setMode(event.target.value as RoutingMode)} className="control"><option value="auto">Recommended</option><option value="cheapest">Lowest cost</option><option value="fastest">Lowest latency</option><option value="best">Best quality</option><option value="balanced">Balanced</option></select></label>
              <label>Fixed-call limit · USD<input aria-label="Fixed-call limit in USD" value={budget} onChange={event => setBudget(event.target.value)} inputMode="decimal" placeholder="No limit" className="control" /></label>
            </div>
          </details>
        </div>
      </form>
      {error ? <p role="alert" className="mt-4 text-xs text-[var(--danger)]">{error}</p> : null}
      {result ? <div aria-live="polite" className="mt-4 border-t border-[var(--line)] pt-4">
        {result.selected ? <div className="flex items-center gap-3">
          <ModelMark model={result.selected} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm">{result.selected.displayName}</p><p className="mt-1 text-xs leading-5 text-[var(--muted)]">{result.reason}</p></div>
          <div className="text-right text-xs max-sm:hidden"><p className="text-[var(--faint)]">Listed price</p><p className="mt-1">{formatPrice(result.selected.fixedCallPriceUsdg)}</p></div>
          <span className="max-sm:hidden"><StatusChip status={result.selected.uptimeState} /></span>
          <Link href={`/model/${result.selected.slug}`} aria-label={`Open ${result.selected.displayName}`} className="button-secondary"><ArrowRight size={16} /></Link>
        </div> : <div><p className="text-sm">No matching model</p><p className="mt-1 text-xs text-[var(--muted)]">{result.reason}</p></div>}
      </div> : null}
    </section>
  );
}

