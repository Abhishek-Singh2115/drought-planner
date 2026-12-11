export function DashboardSkeleton() {
  return (
    <div
      className="mx-auto max-w-5xl space-y-8 px-4 py-8"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="h-24 border-b border-rule bg-paper-alt/60" />
      <div className="grid grid-cols-1 gap-6 border-b border-rule pb-8 md:grid-cols-3">
        <div className="h-32 bg-paper-alt/60 md:col-span-2" />
        <div className="h-32 bg-paper-alt/60" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 border-t border-rule bg-paper-alt/50" />
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12" aria-busy="true">
      <div className="h-80 rounded-[6px] border border-rule bg-paper-alt/60" />
    </div>
  );
}
