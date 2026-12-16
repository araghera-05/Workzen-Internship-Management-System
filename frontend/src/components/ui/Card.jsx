/**
 * Reusable theme-aware Card surface container.
 */

function Card({
  title,
  description,
  headerAction,
  children,
  padding = "default",
  className = "",
  contentClassName = "",
}) {
  const hasHeader = Boolean(title || description || headerAction);
  const bodyPadding = padding === "none" ? "" : "p-5 sm:p-6";

  return (
    <section
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs transition-colors duration-150 ${className}`}
    >
      {hasHeader && (
        <div className="flex flex-col gap-2 border-b border-[var(--border-subtle)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base font-semibold text-[var(--text-primary)] sm:text-lg">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
                {description}
              </p>
            )}
          </div>
          {headerAction && (
            <div className="shrink-0">{headerAction}</div>
          )}
        </div>
      )}

      <div className={`${bodyPadding} ${contentClassName}`.trim()}>
        {children}
      </div>
    </section>
  );
}

export default Card;
