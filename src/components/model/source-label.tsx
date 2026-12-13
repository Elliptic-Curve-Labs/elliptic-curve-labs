import type { InferenceResource } from "@/lib/domain/types";

export function SourceLabel({ model }: { model: InferenceResource }) {
  const label =
    model.endpointType === "agent"
      ? "Agent"
      : model.paymentValidation === "challenge"
        ? "Direct x402"
        : model.source === "provider-catalog"
          ? "Provider listing"
          : "Documentation";
  return (
    <span className="data rounded-[3px] border border-[var(--line)] bg-[var(--surface)] px-1.5 py-1 text-[10px] tracking-normal text-[var(--muted)]">
      {label}
    </span>
  );
}
