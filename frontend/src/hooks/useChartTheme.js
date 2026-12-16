import { useTheme } from "../context/ThemeContext";

/**
 * Provides Light/Dark theme-aware colors for Recharts axes, grids, legends, and tooltips.
 */
export function useChartTheme() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return {
    isDark,
    gridStroke: isDark ? "#1e293b" : "#e2e8f0",
    tickColor: isDark ? "#94a3b8" : "#475569",
    legendColor: isDark ? "#cbd5e1" : "#334155",
    tooltipStyle: {
      backgroundColor: isDark ? "#111827" : "#ffffff",
      borderColor: isDark ? "#1e293b" : "#e2e8f0",
      borderRadius: "0.75rem",
      color: isDark ? "#f8fafc" : "#0f172a",
      fontSize: "0.8125rem",
      boxShadow: isDark
        ? "0 10px 25px -5px rgba(0, 0, 0, 0.5)"
        : "0 10px 25px -5px rgba(15, 23, 42, 0.1)",
    },
    tooltipItemStyle: {
      color: isDark ? "#f8fafc" : "#0f172a",
    },
  };
}
