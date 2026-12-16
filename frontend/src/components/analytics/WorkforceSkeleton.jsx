/**
 * Theme-aware loading skeleton for the Workforce Analytics page.
 */
function WorkforceSkeleton() {
  return (
    <div
      className="space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="Loading workforce analytics"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((key) => (
          <div
            key={key}
            className="h-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
          >
            <div className="h-3.5 w-20 rounded bg-[var(--bg-surface-subtle)]" />
            <div className="mt-4 h-7 w-14 rounded bg-[var(--bg-surface-subtle)]" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5" />
        <div className="h-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-7" />
      </div>

      <div className="h-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
    </div>
  );
}

export default WorkforceSkeleton;
