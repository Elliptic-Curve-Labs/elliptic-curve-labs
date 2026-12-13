export function ModelTableHeader() {
  return (
    <div className="data grid grid-cols-[minmax(260px,2fr)_minmax(108px,0.65fr)_minmax(105px,0.65fr)_minmax(90px,0.55fr)_minmax(110px,0.65fr)_auto] gap-4 border-y border-[var(--line)] bg-[rgb(9_25_20/0.94)] px-3 py-2.5 text-[11px] tracking-[0.02em] text-[var(--faint)] max-lg:grid-cols-[minmax(220px,2fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_minmax(100px,0.65fr)_auto] max-sm:hidden">
      <span>Model</span>
      <span>Price source</span>
      <span>Input / 1M</span>
      <span className="max-lg:hidden">Context limit</span>
      <span>Availability</span>
      <span className="text-right">Open</span>
    </div>
  );
}

