"use client";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";

import { useEffect, useMemo, useState } from "react";
import { Code, CurrencyDollar, Database, Funnel, MagnifyingGlass, Stack, X } from "@phosphor-icons/react";
import { ApiDirectory } from "@/components/home/api-directory";
import { Footer } from "@/components/layout/footer";
import { ModelRow } from "@/components/model/model-row";
import { ModelTableHeader } from "@/components/model/model-table-header";
import { useModels } from "@/hooks/use-models";
import type { InferenceResource } from "@/lib/domain/types";

type Sort = "recommended" | "cheapest" | "fastest" | "context" | "coding" | "reasoning";
type QuickFilter = "all" | "payable" | "cheap" | "context" | "coding";

function Filters({ providers, provider, setProvider, maxPrice, setMaxPrice, status, setStatus, context, setContext }: {
  providers: string[];
  provider: string;
  setProvider: (value: string) => void;
  maxPrice: string;
  setMaxPrice: (value: string) => void;
  status: string;
  setStatus: (value: string) => void;
  context: string;
  setContext: (value: string) => void;
}) {
  return <div className="space-y-5">
    <label className="block text-xs text-[var(--muted)]">API provider<select value={provider} onChange={event => setProvider(event.target.value)} className="control mt-2 w-full px-2 text-sm"><option value="all">All providers</option>{providers.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
    <label className="block text-xs text-[var(--muted)]">Input budget · USD / 1M<input value={maxPrice} onChange={event => setMaxPrice(event.target.value)} inputMode="decimal" placeholder="Any" className="control data mt-2 w-full px-3 text-sm" /></label>
    <label className="block text-xs text-[var(--muted)]">Minimum context<select value={context} onChange={event => setContext(event.target.value)} className="control mt-2 w-full px-2 text-sm"><option value="all">No minimum</option><option value="128k">128k or more</option><option value="1m">1M or more</option></select></label>
    <label className="block text-xs text-[var(--muted)]">Availability<select value={status} onChange={event => setStatus(event.target.value)} className="control mt-2 w-full px-2 text-sm"><option value="all">All availability</option><option value="available">Available</option><option value="degraded">Degraded</option><option value="unavailable">Unavailable</option><option value="unknown">Unknown</option></select></label>
    <div><p className="text-xs text-[var(--muted)]">Provider pricing</p><div className="mt-2 rounded-[6px] border border-[var(--line)] p-3 text-xs leading-5 text-[var(--muted)]">Token prices come from the live provider catalog. Your API account is billed for actual input and output usage.</div></div>
  </div>;
}

function sortModels(models: InferenceResource[], sort: Sort) {
  const copy = [...models];
  if (sort === "cheapest") return copy.sort((a, b) => (a.inputPricePerMillion ?? Infinity) - (b.inputPricePerMillion ?? Infinity));
  if (sort === "fastest") return copy.sort((a, b) => (a.observedLatencyMs ?? Infinity) - (b.observedLatencyMs ?? Infinity));
  if (sort === "context") return copy.sort((a, b) => (b.contextWindow ?? -1) - (a.contextWindow ?? -1));
  if (sort === "coding") return copy.sort((a, b) => (b.scores.coding?.score ?? -1) - (a.scores.coding?.score ?? -1));
  if (sort === "reasoning") return copy.sort((a, b) => (b.scores.reasoning?.score ?? -1) - (a.scores.reasoning?.score ?? -1));
  return copy.sort((a, b) => Number(b.uptimeState === "available") - Number(a.uptimeState === "available"));
}

const quickFilters = [
  { id: "payable", label: "Ready to run", icon: Database },
  { id: "cheap", label: "Low cost", icon: CurrencyDollar },
  { id: "context", label: "Long context", icon: Stack },
  { id: "coding", label: "Coding", icon: Code },
] as const;

export function ModelsExplorer() {
  const catalog = useModels();
  const privateDraft = usePrivateDraft("catalog-search", "");
  const { value: query, update: setQuery } = privateDraft;
  const [provider, setProvider] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [status, setStatus] = useState("all");
  const [context, setContext] = useState("all");
  const [sort, setSort] = useState<Sort>("recommended");
  const [quick, setQuick] = useState<QuickFilter>("all");
  const [availableDataOnly, setAvailableDataOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const providers = useMemo(() => [...new Set((catalog.data?.models ?? []).map(model => model.providerName))].sort(), [catalog.data]);

  useEffect(() => { const params = new URLSearchParams(window.location.search); const query = params.get("q") ?? params.get("task"); if (query) setQuery(query); }, [setQuery]);

  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [filtersOpen]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const limit = maxPrice.trim() === "" ? null : Number(maxPrice);
    return sortModels((catalog.data?.models ?? []).filter(model => {
      if (term && ![model.displayName, model.providerName, model.providerModelId, ...model.capabilities].filter(Boolean).join(" ").toLowerCase().includes(term)) return false;
      if (provider !== "all" && model.providerName !== provider) return false;
      if (status !== "all" && model.uptimeState !== status) return false;
      if (limit !== null && Number.isFinite(limit) && (model.inputPricePerMillion === null || model.inputPricePerMillion > limit)) return false;
      if (context === "128k" && (model.contextWindow ?? 0) < 128_000) return false;
      if (context === "1m" && (model.contextWindow ?? 0) < 1_000_000) return false;
      if (quick === "payable" && !model.directlyCallable) return false;
      if (quick === "cheap" && (model.inputPricePerMillion === null || model.inputPricePerMillion > 1)) return false;
      if (quick === "context" && (model.contextWindow ?? 0) < 1_000_000) return false;
      if (quick === "coding" && !model.capabilities.includes("coding")) return false;
      if (availableDataOnly && model.inputPricePerMillion === null && model.contextWindow === null && model.observedLatencyMs === null) return false;
      return true;
    }), sort);
  }, [availableDataOnly, catalog.data, context, maxPrice, provider, query, quick, sort, status]);

  const filterProps = { providers, provider, setProvider, maxPrice, setMaxPrice, status, setStatus, context, setContext };
  const reset = () => { setQuery(""); setProvider("all"); setStatus("all"); setMaxPrice(""); setContext("all"); setQuick("all"); setAvailableDataOnly(false); };

  return <>
    <main className="pb-10">
      <ApiDirectory />
      <section className="page-hero border-b border-[var(--line)]">
        <div className="shell grid grid-cols-[1fr_auto] items-end gap-6 py-10 max-sm:grid-cols-1">
          <div><p className="eyebrow">Private compute & model discovery</p><h1 className="mt-3 text-5xl font-medium tracking-[-0.06em] max-sm:text-4xl">Choose your next intelligence</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Explore models for reasoning, code, and creative work. Inspect context, capabilities, and provider pricing.</p></div>
          <div className="data text-right text-xs text-[var(--muted)] max-sm:text-left"><p>{catalog.data?.models.length ?? 0} models</p><p className="mt-1">{catalog.data?.sources.length ?? 0} catalog {catalog.data?.sources.length === 1 ? "source" : "sources"}</p></div>
        </div>
      </section>

      <div className="sticky top-[68px] z-20 border-b border-[var(--line)] bg-[rgb(9_25_20/0.9)] py-4 backdrop-blur-2xl max-xl:top-[108px]">
        <div className="shell flex flex-wrap items-center gap-3">
          <label className="control flex min-w-[260px] flex-1 items-center gap-2 px-3"><MagnifyingGlass size={17} className="text-[var(--muted)]" /><span className="sr-only">Search models</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search models or capabilities" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
          <div role="group" aria-label="Quick filters" className="flex gap-2 overflow-x-auto max-xl:order-3 max-xl:w-full">
            {quickFilters.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={quick === id} onClick={() => setQuick(current => current === id ? "all" : id)} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-[7px] border px-3 text-xs ${quick === id ? "border-[var(--accent)] bg-[rgb(151_252_228/0.08)] text-[var(--text)]" : "border-[var(--line)] text-[var(--muted)] hover:border-[var(--line-strong)]"}`}><Icon size={15} />{label}</button>)}
          </div>
          <label className="flex min-h-10 items-center gap-2 text-xs text-[var(--muted)]"><span>With metrics</span><input type="checkbox" checked={availableDataOnly} onChange={event => setAvailableDataOnly(event.target.checked)} className="h-4 w-4 accent-[var(--accent)]" /></label>
          <select aria-label="Sort models" value={sort} onChange={event => setSort(event.target.value as Sort)} className="control px-3 text-sm max-sm:w-36"><option value="recommended">Recommended</option><option value="cheapest">Price: low to high</option><option value="fastest">Fastest</option><option value="context">Longest context</option><option value="coding">Coding score</option><option value="reasoning">Reasoning score</option></select>
          <button type="button" onClick={() => setFiltersOpen(true)} className="button-secondary px-3" aria-label="Open filters"><Funnel size={17} /></button>
        </div>
      </div>

      <div className="shell"><PrivateDraft draft={privateDraft} /></div>
      <div className="shell mt-6 grid grid-cols-[250px_minmax(0,1fr)] gap-8 max-lg:grid-cols-1">
        <aside className="border-r border-[var(--line)] pr-6 max-lg:hidden"><Filters {...filterProps} /><button type="button" onClick={reset} className="mt-8 text-xs text-[var(--muted)] hover:text-[var(--text)]">Clear filters</button></aside>
        <section aria-label="Model results" className="min-w-0"><div className="mb-3 flex items-center justify-between text-xs text-[var(--muted)]"><span>{filtered.length} models found</span><span>Pricing from providers</span></div><ModelTableHeader />
          {catalog.isLoading ? <div className="space-y-px">{Array.from({ length: 8 }).map((_, index) => <div key={index} className="skeleton h-[72px]" />)}</div> : catalog.isError ? <div className="border-b border-[var(--line)] py-16 text-center"><p>Model discovery failed.</p><button type="button" onClick={() => catalog.refetch()} className="button-secondary mt-4 text-sm">Retry</button></div> : filtered.length > 0 ? <div className="content-auto">{filtered.map(model => <ModelRow key={model.id} model={model} compareHref={`/compare?models=${encodeURIComponent(model.slug)}`} />)}</div> : <div className="border-b border-[var(--line)] py-16 text-center"><p>No models match these filters.</p><button type="button" onClick={reset} className="button-secondary mt-4 text-sm">Clear filters</button></div>}
        </section>
      </div>
    </main>

    {filtersOpen ? <div role="dialog" aria-modal="true" aria-label="Model filters" className="fixed inset-0 z-50 modal-backdrop" onMouseDown={() => setFiltersOpen(false)}><div className="modal-glass absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[24px] p-5" onMouseDown={event => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><p className="font-medium">Filters</p><button type="button" onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="grid h-10 w-10 place-items-center text-[var(--muted)]"><X size={18} /></button></div><Filters {...filterProps} /><div className="mt-6 grid grid-cols-[auto_1fr] gap-3"><button type="button" onClick={reset} className="button-secondary">Reset</button><button type="button" onClick={() => setFiltersOpen(false)} className="button-primary">Show {filtered.length} models</button></div></div></div> : null}
    <Footer />
  </>;
}



