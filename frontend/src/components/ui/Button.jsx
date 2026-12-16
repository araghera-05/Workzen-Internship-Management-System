/**
 * Reusable Workzen Button primitive.
 * Supports primary, secondary, outline, danger, and ghost variants,
 * plus small/medium/large sizes, disabled, and loading states.
 */

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--brand-primary)] hover:bg-[var(--brand-hover)] text-white shadow-xs",
  secondary:
    "bg-[var(--bg-surface-subtle)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)]",
  outline:
    "bg-transparent border border-[var(--border-strong)] hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]",
  danger:
    "bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500 text-white shadow-xs",
  ghost:
    "bg-transparent hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
};

const SIZE_CLASSES = {
  small: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  medium: "px-4 py-2 text-sm rounded-xl gap-2",
  md: "px-4 py-2 text-sm rounded-xl gap-2",
  large: "px-5 py-2.5 text-base rounded-xl gap-2.5",
  lg: "px-5 py-2.5 text-base rounded-xl gap-2.5",
};

function Button({
  children,
  variant = "primary",
  size = "medium",
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  ...props
}) {
  const isDisabled = disabled || loading;
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.medium;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] disabled:opacity-55 disabled:cursor-not-allowed ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}

export default Button;
