import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BracketsCurly, CurrencyDollar, Gauge, Pulse } from "@phosphor-icons/react/dist/ssr";
import { Footer } from "@/components/layout/footer";
import { ModelMark } from "@/components/model/model-mark";
import { SourceLabel } from "@/components/model/source-label";
import { StatusChip } from "@/components/model/status-chip";
import { InferenceWorkbench } from "@/components/playground/inference-workbench";
import { findCatalogModel } from "@/lib/server/catalog";
import { formatContext, formatLatency, formatPrice } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function findModel(slug: string) {
  return findCatalogModel(slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const model = await findModel(slug);
  return model
    ? { title: model.displayName, description: model.description }
    : { title: "Model not found" };
}

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const model = await findModel(slug);
  if (!model) notFound();

  const facts = [
    { label: "Listed call price", value: formatPrice(model.fixedCallPriceUsdg), icon: CurrencyDollar },
    { label: "Observed latency", value: formatLatency(model.observedLatencyMs), icon: Gauge },
    { label: "Context", value: formatContext(model.contextWindow), icon: BracketsCurly },
    { label: "Availability", value: model.uptimeState, icon: Pulse },
  ];

  return (
    <>
      <main>
        <section className="page-hero border-b border-[var(--line)]"><div className="shell pb-12 pt-7">
          <Link href="/models" className="inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--text)]">
            <ArrowLeft size={14} /> Back to models
          </Link>
          <div className="mt-10 grid grid-cols-[1.2fr_0.8fr] gap-12 max-lg:grid-cols-1">
            <div>
              <div className="flex items-center gap-4">
                <ModelMark model={model} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SourceLabel model={model} />
                    <StatusChip status={model.uptimeState} />
                  </div>
                  <h1 className="mt-3 text-4xl font-medium tracking-[-0.045em] sm:text-6xl">{model.displayName}</h1>
                </div>
              </div>
              <p className="mt-7 max-w-2xl text-base leading-7 text-[var(--muted)]">{model.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {model.capabilities.map(capability => <span key={capability} className="rounded-[4px] border border-[var(--line)] px-2.5 py-1.5 text-xs text-[var(--muted)]">{capability}</span>)}
              </div>
              {model.directlyCallable && model.uptimeState !== "unavailable" ? (
                <a href="#pay-and-run" className="button-primary mt-7">
                  Review &amp; run · {formatPrice(model.fixedCallPriceUsdg)}
                </a>
              ) : null}
            </div>
            <div className="border-l border-[var(--line)] pl-8 max-lg:border-l-0 max-lg:border-t max-lg:pl-0 max-lg:pt-7">
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[5px] border border-[var(--line)] bg-[var(--line)]">
                {facts.map(({ label, value, icon: Icon }) => (
                  <div key={label} className="bg-[var(--surface)] p-4">
                    <Icon size={17} className="text-[var(--accent)]" />
                    <dt className="mt-5 text-[10px] uppercase tracking-[0.12em] text-[var(--faint)]">{label}</dt>
                    <dd className="data mt-1.5 text-sm capitalize">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 text-xs leading-6 text-[var(--muted)]">
                <p>Price evidence: {model.paymentValidation === "challenge" ? "live x402 challenge" : model.paymentValidation === "catalog" ? "provider catalog" : model.paymentValidation}.</p>
                <p>Payment: {model.payableNow ? "currently challenged" : "your inference provider account"}.</p>
              </div>
            </div>
          </div>
        </div></section>
        <InferenceWorkbench model={model} />
      </main>
      <Footer />
    </>
  );
}

