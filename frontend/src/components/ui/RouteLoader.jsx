/**
 * Theme-aware loading screen displayed while lazy-loaded route chunks are fetched.
 */
function RouteLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 text-[var(--text-primary)]"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-8 py-6 shadow-sm">
        <div
          aria-hidden="true"
          className="h-9 w-9 animate-spin rounded-full border-3 border-[var(--border-subtle)] border-t-[var(--brand-primary)]"
        />
        <div className="text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Loading workspace
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Preparing Workzen module...
          </p>
        </div>
      </div>
    </div>
  );
}

export default RouteLoader;
