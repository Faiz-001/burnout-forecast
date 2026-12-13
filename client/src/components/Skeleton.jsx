// Placeholder shown while the first forecast loads, shaped like the real layout
const bar = 'animate-pulse rounded-lg bg-slate-300/60 dark:bg-white/10';

function PanelSkeleton({ className = '' }) {
  return (
    <div className={`card min-h-0 space-y-3 p-4 ${className}`}>
      <div className={`${bar} h-5 w-1/2`} />
      <div className={`${bar} h-3 w-1/3`} />
      <div className={`${bar} h-10`} />
      <div className={`${bar} h-10`} />
      <div className={`${bar} h-10`} />
    </div>
  );
}

export default function Skeleton() {
  return (
    <div role="status" aria-busy="true" className="relative flex min-h-0 flex-1 flex-col gap-3">
      <span className="sr-only">Loading your forecast…</span>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-3" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-300/60 sm:h-[7.5rem] dark:bg-white/10" />
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3 lg:grid-cols-12" aria-hidden="true">
        <PanelSkeleton className="lg:col-span-4" />
        <PanelSkeleton className="hidden lg:col-span-4 lg:block" />
        <PanelSkeleton className="hidden lg:col-span-4 lg:block" />
      </div>
    </div>
  );
}
