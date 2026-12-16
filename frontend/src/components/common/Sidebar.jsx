import { NavLink } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaSignOutAlt,
  FaTimes,
} from "react-icons/fa";
import { NAV_GROUPS } from "../../config/navigation";
import Badge from "../ui/Badge";
import WorkzenBrand from "./WorkzenBrand";

/**
 * Collapsible, role-aware Workzen sidebar with mobile drawer support.
 */
function Sidebar({
  role,
  user,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onLogout,
}) {
  const userInitial = user?.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : "U";

  const visibleGroups = NAV_GROUPS.filter((group) =>
    group.roles.includes(role)
  );

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isMobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      <aside
        aria-label="Primary Navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-[var(--text-primary)] transition-all duration-200 ease-in-out lg:sticky lg:top-0 lg:z-30 lg:h-screen ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } w-64 ${isCollapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[var(--border-subtle)] px-4 ${
            isCollapsed ? "lg:justify-center lg:px-2" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <WorkzenBrand
              variant="horizontal"
              className={isCollapsed ? "h-8 lg:hidden" : "h-8"}
            />
            {isCollapsed && (
              <WorkzenBrand
                variant="icon"
                className="hidden h-9 w-9 lg:block"
              />
            )}
          </div>

          {/* Desktop collapse toggle */}
          {!isCollapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer lg:inline-flex"
            >
              <FaChevronLeft size={13} />
            </button>
          )}

          {/* Mobile drawer close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer lg:hidden"
          >
            <FaTimes size={15} />
          </button>
        </div>

        {/* Desktop expand button when collapsed */}
        {isCollapsed && (
          <div className="hidden justify-center border-b border-[var(--border-subtle)] py-2 lg:flex">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              <FaChevronRight size={13} />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav
          className={`flex-1 space-y-5 px-3 py-4 ${
            isCollapsed ? "lg:overflow-visible overflow-y-auto" : "overflow-y-auto"
          }`}
        >
          {visibleGroups.map((group) => {
            const visibleItems = group.items.filter((item) =>
              item.roles.includes(role)
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.id}>
                <p
                  className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] ${
                    isCollapsed ? "lg:hidden" : ""
                  }`}
                >
                  {group.label}
                </p>

                {isCollapsed && (
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-2 hidden h-px w-8 bg-[var(--border-subtle)] lg:block"
                  />
                )}

                <ul className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const label = item.getLabel(role);

                    if (item.placeholder) {
                      return (
                        <li
                          key={item.id}
                          className="group/item relative"
                        >
                          <div
                            aria-disabled="true"
                            title={
                              isCollapsed
                                ? `${label} (Coming Soon)`
                                : "Coming in a future update"
                            }
                            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[var(--text-muted)] opacity-75 select-none cursor-not-allowed ${
                              isCollapsed ? "lg:justify-center lg:px-0" : ""
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span
                              className={`flex-1 truncate ${
                                isCollapsed ? "lg:hidden" : ""
                              }`}
                            >
                              {label}
                            </span>
                            {item.badge && (
                              <span className={isCollapsed ? "lg:hidden" : ""}>
                                <Badge variant="neutral">{item.badge}</Badge>
                              </span>
                            )}
                          </div>

                          {/* Collapsed hover tooltip */}
                          {isCollapsed && (
                            <div
                              role="tooltip"
                              className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-md lg:group-hover/item:flex"
                            >
                              <span>{label}</span>
                              {item.badge && (
                                <Badge variant="neutral">{item.badge}</Badge>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li
                        key={item.id}
                        className="group/item relative"
                      >
                        <NavLink
                          to={item.to}
                          onClick={onCloseMobile}
                          title={isCollapsed ? label : undefined}
                          className={({ isActive }) =>
                            `relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 ${
                              isCollapsed ? "lg:justify-center lg:px-0" : ""
                            } ${
                              isActive
                                ? "bg-[var(--brand-soft)] font-semibold text-[var(--brand-primary)]"
                                : "font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--brand-primary)]"
                                />
                              )}
                              <Icon className="h-4 w-4 shrink-0" />
                              <span
                                className={`truncate ${
                                  isCollapsed ? "lg:hidden" : ""
                                }`}
                              >
                                {label}
                              </span>
                            </>
                          )}
                        </NavLink>

                        {/* Collapsed hover tooltip */}
                        {isCollapsed && (
                          <div
                            role="tooltip"
                            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-md lg:group-hover/item:block"
                          >
                            {label}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="shrink-0 border-t border-[var(--border-subtle)] p-3">
          <div
            className={`flex items-center gap-3 rounded-xl bg-[var(--bg-surface-subtle)] p-2.5 ${
              isCollapsed ? "lg:justify-center lg:p-2" : ""
            }`}
          >
            <div
              title={
                isCollapsed
                  ? `${user?.full_name || "User"} (${role})`
                  : undefined
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-semibold text-white"
            >
              {userInitial}
            </div>

            <div className={`min-w-0 flex-1 ${isCollapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {user?.full_name || "User"}
              </p>
              <div className="mt-0.5">
                <Badge
                  variant={role === "Mentor" ? "violet" : "success"}
                  dot
                >
                  {role}
                </Badge>
              </div>
            </div>
          </div>

          <div className="group/item relative mt-2">
            <button
              type="button"
              onClick={onLogout}
              title={isCollapsed ? "Logout" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors cursor-pointer ${
                isCollapsed ? "lg:justify-center lg:px-0" : ""
              }`}
            >
              <FaSignOutAlt className="h-4 w-4 shrink-0" />
              <span className={isCollapsed ? "lg:hidden" : ""}>Logout</span>
            </button>

            {isCollapsed && (
              <div
                role="tooltip"
                className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-md lg:group-hover/item:block"
              >
                Logout
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
