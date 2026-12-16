import { FaCheckCircle, FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "../context/ThemeContext";
import WorkzenBrand from "../components/common/WorkzenBrand";

/**
 * Workzen split-screen authentication layout.
 * Renders a branding/overview panel on desktop and a theme-aware form panel
 * with a Light/Dark toggle accessible on all viewports.
 */
function AuthLayout({ children }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Left Brand & Platform Overview Panel (Desktop) */}
      <aside className="relative hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-10 text-white">
        {/* Subtle decorative background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex flex-col gap-1.5">
          <WorkzenBrand
            variant="horizontal"
            forceDarkSurface
            className="h-10 w-fit"
          />
          <p className="text-xs font-medium text-indigo-200/80">
            Internship Management &amp; Workforce Intelligence
          </p>
        </div>

        {/* Product Description & Visual Illustration */}
        <div className="relative z-10 my-auto space-y-8 py-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight leading-snug text-white">
              Structured internships, clear mentor guidance, measurable growth.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Centralize daily attendance, task milestones, weekly reports, and
              mentor feedback in one workspace built for interns and mentors.
            </p>
          </div>

          <ul className="space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-3">
              <FaCheckCircle className="h-4 w-4 shrink-0 text-indigo-400" />
              <span>Role-based workspaces for Interns and Mentors</span>
            </li>
            <li className="flex items-center gap-3">
              <FaCheckCircle className="h-4 w-4 shrink-0 text-indigo-400" />
              <span>Task tracking, weekly reports, and attendance logs</span>
            </li>
            <li className="flex items-center gap-3">
              <FaCheckCircle className="h-4 w-4 shrink-0 text-indigo-400" />
              <span>Structured mentor feedback and progress insights</span>
            </li>
          </ul>

          {/* Clean abstract workspace preview graphic */}
          <div
            aria-hidden="true"
            className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-200">
                  Workzen Workspace
                </span>
              </div>
              <span className="rounded-full bg-indigo-500/25 px-2.5 py-0.5 text-[11px] font-medium text-indigo-200">
                Live Sync
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="h-2 w-12 rounded bg-slate-400/40" />
                <div className="mt-2.5 h-5 w-10 rounded bg-indigo-400/70" />
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="h-2 w-14 rounded bg-slate-400/40" />
                <div className="mt-2.5 h-5 w-12 rounded bg-emerald-400/70" />
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="h-2 w-10 rounded bg-slate-400/40" />
                <div className="mt-2.5 h-5 w-9 rounded bg-sky-400/70" />
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          Workzen Platform
        </p>
      </aside>

      {/* Right Authentication Form Panel */}
      <div className="relative flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12">
        {/* Top Bar: Mobile Brand + Theme Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center lg:invisible">
            <WorkzenBrand variant="horizontal" className="h-8" />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            {theme === "dark" ? <FaSun size={15} /> : <FaMoon size={15} />}
          </button>
        </div>

        {/* Centered Auth Form Container */}
        <main className="mx-auto my-8 w-full max-w-md">{children}</main>

        <div className="text-center text-xs text-[var(--text-muted)]">
          Workzen &mdash; Internship Management &amp; Workforce Intelligence
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
