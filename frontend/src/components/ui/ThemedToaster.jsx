import { Toaster } from "react-hot-toast";
import { useTheme } from "../../context/ThemeContext";

/**
 * Theme-aware react-hot-toast Toaster configured for Light and Dark modes.
 * Supports success, error, loading, and normal (blank) toast messages.
 */
function ThemedToaster() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Toaster
      position="top-right"
      gutter={10}
      toastOptions={{
        duration: 3500,
        style: {
          background: "var(--toast-bg)",
          color: "var(--toast-text)",
          borderWidth: "1px",
          borderStyle: "solid",
          borderColor: "var(--toast-border)",
          borderRadius: "0.75rem",
          fontSize: "0.875rem",
          fontWeight: 500,
          padding: "12px 16px",
          boxShadow: isDark
            ? "0 10px 25px -5px rgba(0, 0, 0, 0.55)"
            : "0 10px 25px -5px rgba(15, 23, 42, 0.1)",
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: "var(--status-success)",
            secondary: "var(--toast-bg)",
          },
          style: {
            borderColor: isDark
              ? "rgba(74, 222, 128, 0.35)"
              : "rgba(21, 128, 61, 0.25)",
          },
        },
        error: {
          duration: 4000,
          iconTheme: {
            primary: "var(--status-danger)",
            secondary: "var(--toast-bg)",
          },
          style: {
            borderColor: isDark
              ? "rgba(248, 113, 113, 0.35)"
              : "rgba(185, 28, 28, 0.25)",
          },
        },
        loading: {
          iconTheme: {
            primary: "var(--brand-primary)",
            secondary: "var(--border-subtle)",
          },
        },
      }}
    />
  );
}

export default ThemedToaster;
