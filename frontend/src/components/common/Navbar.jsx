import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaBars,
  FaChevronDown,
  FaMoon,
  FaSignOutAlt,
  FaSun,
  FaUser,
} from "react-icons/fa";
import { useTheme } from "../../context/ThemeContext";
import { getRouteMeta } from "../../config/navigation";
import Badge from "../ui/Badge";

/**
 * Sticky top navigation bar with mobile sidebar trigger, active breadcrumb/title,
 * Light/Dark theme switcher, and user profile menu.
 */
function Navbar({ role, user, onOpenMobile, onLogout }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const routeMeta = getRouteMeta(location.pathname, role);
  const userInitial = user?.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : "U";

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-sm transition-colors duration-150 sm:px-6">
      {/* Left: Mobile Sidebar Toggle + Breadcrumb / Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer lg:hidden"
        >
          <FaBars size={15} />
        </button>

        <div className="min-w-0">
          <p className="hidden items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] sm:flex">
            <span>Workzen</span>
            <span>/</span>
            <span>{routeMeta.group}</span>
          </p>
          <h2 className="truncate text-base font-semibold text-[var(--text-primary)] sm:text-lg leading-tight">
            {routeMeta.title}
          </h2>
        </div>
      </div>

      {/* Right: Theme Toggle + User Profile Menu */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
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

        {/* User Profile Dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white">
              {userInitial}
            </div>

            <div className="hidden min-w-0 sm:block">
              <p className="max-w-32 truncate text-sm font-medium text-[var(--text-primary)] leading-tight">
                {user?.full_name || "User"}
              </p>
            </div>

            <span className="hidden md:inline-flex">
              <Badge variant={role === "Mentor" ? "violet" : "success"}>
                {role}
              </Badge>
            </span>

            <FaChevronDown
              size={11}
              className={`text-[var(--text-muted)] transition-transform duration-150 ${
                isMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-lg"
            >
              <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {user?.full_name || "User"}
                </p>
                {user?.email && (
                  <p className="truncate text-xs text-[var(--text-secondary)] mt-0.5">
                    {user.email}
                  </p>
                )}
                <div className="mt-2">
                  <Badge
                    variant={role === "Mentor" ? "violet" : "success"}
                    dot
                  >
                    {role}
                  </Badge>
                </div>
              </div>

              <div className="mt-1 space-y-1">
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <FaUser size={13} />
                  <span>Profile</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors cursor-pointer"
                >
                  <FaSignOutAlt size={13} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
