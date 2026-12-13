import type { ModelStatus } from "@/lib/domain/types";

const labels: Record<ModelStatus, string> = {
  available: "Listed",
  degraded: "Degraded",
  unavailable: "Unavailable",
  unknown: "Unknown",
};

export function StatusChip({ status }: { status: ModelStatus }) {
  const color =
    status === "available"
      ? "bg-[var(--success)]"
      : status === "degraded"
        ? "bg-[var(--warning)]"
        : status === "unavailable"
          ? "bg-[var(--danger)]"
          : "bg-[var(--faint)]";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] px-2 py-1 text-[11px] text-[var(--muted)]">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} aria-hidden="true" />
      {labels[status]}
    </span>
  );
}

