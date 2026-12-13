"use client";

import { PrivateWorkspace } from "./private-workspace";
import { NitoSession } from "@/components/nito/session";
import { useMemo, useState } from "react";
import { CaretDown } from "@phosphor-icons/react";
import { useModels } from "@/hooks/use-models";
import { InferenceWorkbench } from "@/components/playground/inference-workbench";

export function PlaygroundClient({ initialSlug }: { initialSlug?: string }) {
 const [provider,setProvider]=useState(initialSlug ? "openrouter" : "workspace");
 return <><div className="shell flex flex-wrap gap-3 py-5"><button className={provider === "workspace" ? "button-primary" : "button-secondary"} onClick={()=>setProvider("workspace")}>Encrypted workspace</button><button className={provider === "nito" ? "button-primary" : "button-secondary"} onClick={()=>setProvider("nito")}>Confidential</button><button className={provider === "openrouter" ? "button-primary" : "button-secondary"} onClick={()=>setProvider("openrouter")}>OpenRouter</button></div>{provider === "workspace" ? <PrivateWorkspace/> : provider === "nito" ? <div className="shell pb-10"><NitoSession/></div> : <OpenRouterPlayground initialSlug={initialSlug}/>}</>;
}
function OpenRouterPlayground({ initialSlug }: { initialSlug?: string }) {
  const query = useModels();
  const [selectedSlug, setSelectedSlug] = useState(initialSlug ?? "");
  const callable = useMemo(() => (query.data?.models.filter(model => model.directlyCallable) ?? []).sort((a, b) => Number(b.uptimeState === "available") - Number(a.uptimeState === "available")), [query.data]);
  const model = callable.find(candidate => candidate.slug === selectedSlug) ?? callable[0];

  if (query.isPending) return <div className="shell min-h-[640px] py-8"><div className="skeleton h-[580px] rounded-[5px]" /></div>;
  if (query.isError) return <div className="shell py-20 text-sm text-[var(--danger)]">Catalog unavailable: {query.error.message}</div>;
  if (!model) return <div className="shell py-20 text-sm text-[var(--muted)]">No models are ready to run.</div>;

  return (
    <>
      <section className="page-hero border-b border-[var(--line)]">
      <div className="shell flex flex-wrap items-end justify-between gap-6 py-8">
        <div>
          <p className="eyebrow">Inference console</p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.04em]">Try a model.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--muted)]">Explore live models, connect your API key, and approve provider usage before each request.</p>
        </div>
        <label className="relative block min-w-72 text-xs text-[var(--muted)]">
          Model
          <select value={model.slug} onChange={event => setSelectedSlug(event.target.value)} className="control data mt-2 w-full appearance-none px-3 pr-10 text-sm">
            {callable.map(candidate => <option key={candidate.id} value={candidate.slug}>{candidate.displayName} / {candidate.providerName}</option>)}
          </select>
          <CaretDown size={14} className="pointer-events-none absolute bottom-3.5 right-3" />
        </label>
      </div>
      </section>
      <InferenceWorkbench key={model.id} model={model} />
    </>
  );
}


