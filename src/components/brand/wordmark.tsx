import Link from "next/link";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Elliptic Curve Labs home"
      className="group inline-flex items-center gap-2.5"
    >
      <img src="/brand/orbit.svg?v=8" alt="" width={36} height={36} className="size-9 shrink-0" />
      <span className="curve-brand text-[1.1rem] sm:text-[1.2rem] leading-tight font-medium leading-none tracking-[-0.035em]">
        Elliptic Curve <span className="text-[var(--accent)]">Labs</span>
      </span>
      {compact ? null : <span className="sr-only">, Solana elliptic curve research</span>}
    </Link>
  );
}


