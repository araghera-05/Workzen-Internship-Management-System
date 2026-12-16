import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Navbar from "../components/common/Navbar";

const SIDEBAR_STORAGE_KEY = "talenttrack_sidebar_collapsed";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readInitialCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

/**
 * Authenticated application shell integrating the collapsible Sidebar and sticky Navbar.
 */
function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(readInitialCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const user = readStoredUser();
  const role = localStorage.getItem("role") || user?.role || "Intern";

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isCollapsed));
    } catch {
      // Ignore storage write errors
    }
  }, [isCollapsed]);

  // Close mobile drawer when Escape is pressed
  useEffect(() => {
    if (!isMobileOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  const handleLogout = () => {
    // Preserve theme preference while clearing all auth/session keys
    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem("theme");
    } catch {
      // Ignore storage read errors
    }

    localStorage.clear();

    if (savedTheme === "light" || savedTheme === "dark") {
      try {
        localStorage.setItem("theme", savedTheme);
      } catch {
        // Ignore storage write errors
      }
    }

    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        role={role}
        user={user}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          role={role}
          user={user}
          onOpenMobile={() => setIsMobileOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
