"use client";
import { usePrivateDraft } from "@/hooks/use-private-draft";
import { PrivateDraft } from "@/components/privacy/private-draft";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useModels } from "@/hooks/use-models";
import { ModelMark } from "@/components/model/model-mark";
import { formatPrice } from "@/lib/utils";

export function ModelSearch() {
  const [open, setOpen] = useState(false);
  const privateDraft = usePrivateDraft("quick-search", "");
  const { value: query, update: setQuery } = privateDraft;
  const models = useModels();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(value => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return models.data?.models.slice(0, 8) ?? [];
    return (
      models.data?.models
        .filter(model =>
          [model.displayName, model.providerName, model.providerModelId, ...model.capabilities]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(term),
        )
        .slice(0, 12) ?? []
    );
  }, [models.data, query]);

  return (
    <>
      <button
        type="button"
        aria-label="Search Elliptic Curve Labs models"
        onClick={() => setOpen(true)}
        className="control flex h-10 min-h-10 w-[min(22vw,320px)] items-center gap-2 px-3 text-left text-sm text-[var(--muted)] max-lg:w-10 max-lg:justify-center max-lg:px-0"
      >
        <MagnifyingGlass size={16} />
        <span className="max-lg:hidden">Search models</span>
        <span className="data ml-auto text-[10px] text-[var(--faint)] max-lg:hidden">Ctrl K</span>
      </button>
      {open && typeof document !== "undefined" ? createPortal((
        <div role="dialog" aria-modal="true" aria-label="Search models" className="fixed inset-0 z-50 modal-backdrop p-4 max-sm:p-0" onMouseDown={() => setOpen(false)}>
          <div
            className="modal-glass mx-auto mt-[10vh] w-full max-w-2xl rounded-[24px] max-sm:mt-0 max-sm:min-h-[100dvh] max-sm:rounded-none"
            onMouseDown={event => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] p-4">
              <MagnifyingGlass size={20} className="text-[var(--muted)]" />
              <input
                autoFocus
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder="Search a model, provider, or capability"
                aria-label="Search models"
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--muted)]"
              />
              <button type="button" aria-label="Close search" onClick={() => setOpen(false)} className="p-1 text-[var(--muted)]">
                <X size={18} />
              </button>
            </div>
            <div className="px-4"><PrivateDraft draft={privateDraft} /></div>
            <div className="max-h-[65vh] overflow-y-auto p-2">
              {models.isLoading ? (
                <div className="space-y-2 p-2">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="skeleton h-14 rounded-[4px]" />)}</div>
              ) : filtered.length > 0 ? (
                filtered.map(model => (
                  <Link
                    key={model.id}
                    href={`/model/${model.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 hover:bg-[var(--surface-hover)]"
                  >
                    <ModelMark model={model} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{model.displayName}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{model.providerName}</p>
                    </div>
                    <span className="data text-xs text-[var(--muted)]">{formatPrice(model.fixedCallPriceUsdg)}</span>
                  </Link>
                ))
              ) : (
                <div className="p-10 text-center">
                  <p>No models found.</p>
                  <p className="mt-2 text-sm text-[var(--muted)]">Try a provider name or a broader capability.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ), document.body) : null}
    </>
  );
}


