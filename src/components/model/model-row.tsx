import { ArrowUpRight, Plus } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { InferenceResource } from "@/lib/domain/types";
import { formatContext, formatPrice } from "@/lib/utils";
import { ModelMark } from "@/components/model/model-mark";
import { StatusChip } from "@/components/model/status-chip";

export function ModelRow({ model, compareHref }: { model: InferenceResource; compareHref?: string }) {
  const evidence = model.paymentValidation === "challenge" ? "Live quote" : model.paymentValidation === "catalog" ? "Provider rate" : "Not provided";
  const evidenceClass = model.paymentValidation === "challenge"
    ? "border-[rgb(151_252_228/0.34)] bg-[rgb(151_252_228/0.05)] text-[var(--accent)]"
    : model.paymentValidation === "catalog"
      ? "border-[var(--line-strong)] text-[var(--muted)]"
      : "border-[rgb(232_189_104/0.4)] text-[var(--warning)]";

  return (
    <article className="group relative grid grid-cols-[minmax(260px,2fr)_minmax(108px,0.65fr)_minmax(105px,0.65fr)_minmax(90px,0.55fr)_minmax(110px,0.65fr)_auto] items-center gap-4 border-b border-[var(--line)] px-3 py-3 hover:bg-[rgb(20_46_36/0.78)] max-lg:grid-cols-[minmax(220px,2fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_auto] max-sm:grid-cols-[1fr_auto] max-sm:gap-y-3 max-sm:px-2 max-sm:py-4">
      <Link href={`/model/${model.slug}`} aria-label={`Open ${model.displayName}`} className="absolute inset-0 z-10 rounded-[8px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]" />

      <div className="pointer-events-none relative z-20 flex min-w-0 items-center gap-3">
        <ModelMark model={model} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[14px] font-normal tracking-[-0.01em] group-hover:text-[var(--accent)]">{model.displayName}</span>

          </div>
          <p className="mt-1 truncate text-xs text-[var(--muted)]">{model.providerName} / {model.providerModelId ?? model.endpointType}</p>
          <div className="mt-2 hidden flex-wrap items-center gap-2 max-sm:flex">
            <span className={`data rounded-[4px] border px-2 py-1 text-[10px] ${evidenceClass}`}>{evidence}</span>
            <span className="data text-xs text-[var(--text)]">{model.inputPricePerMillion !== null ? `$${model.inputPricePerMillion.toFixed(2)}` : formatPrice(model.fixedCallPriceUsdg)}</span>
            <span className="data text-xs text-[var(--muted)]">{formatContext(model.contextWindow)}</span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none relative z-20 max-sm:hidden"><span className={`data inline-flex rounded-[4px] border px-2 py-1 text-[10px] ${evidenceClass}`}>{evidence}</span></div>
      <div className="pointer-events-none relative z-20 max-sm:hidden"><p className="data text-sm">{model.inputPricePerMillion !== null ? `$${model.inputPricePerMillion.toFixed(2)}` : formatPrice(model.fixedCallPriceUsdg)}</p><p className="mt-1 text-[10px] text-[var(--faint)]">/ 1M input tokens</p></div>
      <div className="pointer-events-none relative z-20 max-lg:hidden"><p className="data text-sm">{formatContext(model.contextWindow)}</p><p className="mt-1 text-[10px] text-[var(--faint)]">Context</p></div>
      <div className="pointer-events-none relative z-20"><StatusChip status={model.uptimeState} /></div>

      <div className="relative z-30 flex items-center justify-end gap-2 max-sm:col-start-2 max-sm:row-start-1">
        {compareHref ? <Link href={compareHref} aria-label={`Compare ${model.displayName}`} className="grid h-9 w-9 place-items-center rounded-[6px] border border-[var(--line)] bg-[rgb(9_25_20/0.84)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--text)]"><Plus size={15} weight="regular" /></Link> : null}
        <Link href={`/model/${model.slug}`} aria-label={`Open ${model.displayName}`} className="grid h-9 w-9 place-items-center rounded-[6px] border border-[var(--line)] bg-[rgb(9_25_20/0.84)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"><ArrowUpRight size={16} /></Link>
      </div>
    </article>
  );
}

