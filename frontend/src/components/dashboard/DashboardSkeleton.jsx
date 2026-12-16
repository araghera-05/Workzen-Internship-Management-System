/**
 * Theme-aware loading skeleton matching the Workzen Dashboard grid.
 */
function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      {/* Header skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded-lg bg-[var(--bg-surface-subtle)]" />
          <div className="h-4 w-72 rounded-lg bg-[var(--bg-surface-subtle)]" />
        </div>
        <div className="h-9 w-36 rounded-xl bg-[var(--bg-surface-subtle)]" />
      </div>

      {/* KPI cards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((key) => (
          <div
            key={key}
            className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
          >
            <div className="h-4 w-24 rounded bg-[var(--bg-surface-subtle)]" />
            <div className="mt-4 h-7 w-16 rounded bg-[var(--bg-surface-subtle)]" />
          </div>
        ))}
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5" />
        <div className="h-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-7" />
      </div>
    </div>
  );
}

export default DashboardSkeleton;
