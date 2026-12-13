export default function ModelLoading() {
  return (
    <main aria-busy="true" aria-label="Loading model resource">
      <section className="page-hero border-b border-[var(--line)]">
        <div className="shell pb-12 pt-7">
          <div className="skeleton h-4 w-28 rounded-[4px]" />
          <div className="mt-10 grid grid-cols-[1.2fr_0.8fr] gap-12 max-lg:grid-cols-1">
            <div>
              <div className="flex items-center gap-4">
                <div className="skeleton h-16 w-16 rounded-[10px]" />
                <div className="flex-1">
                  <div className="skeleton h-4 w-36 rounded-[4px]" />
                  <div className="skeleton mt-4 h-12 w-[min(28rem,80%)] rounded-[6px]" />
                </div>
              </div>
              <div className="mt-8 space-y-3">
                <div className="skeleton h-3 w-full rounded-[3px]" />
                <div className="skeleton h-3 w-10/12 rounded-[3px]" />
                <div className="skeleton h-3 w-7/12 rounded-[3px]" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--line)]">
              {Array.from({ length: 4 }).map((_, index) => <div key={index} className="bg-[var(--surface)] p-4"><div className="skeleton h-4 w-4 rounded-full" /><div className="skeleton mt-8 h-3 w-20 rounded-[3px]" /><div className="skeleton mt-3 h-4 w-24 rounded-[3px]" /></div>)}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
