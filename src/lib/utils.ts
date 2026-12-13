export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function formatPrice(value: number | null): string {
  if (value === null) return "Token pricing";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: value < 0.01 ? 3 : 2,
    maximumFractionDigits: 6,
  })}`;
}

export function formatLatency(value: number | null): string {
  if (value === null) return "N/A";
  if (value < 1000) return `${Math.round(value)} ms`;
  return `${(value / 1000).toFixed(1)} s`;
}

export function formatContext(value: number | null): string {
  if (value === null) return "N/A";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return value.toLocaleString("en-US");
}

export function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown upstream error";
}

