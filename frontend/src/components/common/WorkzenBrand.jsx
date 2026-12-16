import { useTheme } from "../../context/ThemeContext";

/**
 * Renders the Workzen SVG brand asset in either full horizontal or icon-only form,
 * automatically adapting wordmark contrast for light, dark, or forced-dark surfaces.
 */
function WorkzenBrand({
  variant = "horizontal",
  forceDarkSurface = false,
  className = "",
}) {
  const { theme } = useTheme();
  const isDarkSurface = forceDarkSurface || theme === "dark";

  if (variant === "icon") {
    return (
      <img
        src="/assets/workzen-icon.svg"
        alt="Workzen"
        className={`h-9 w-9 shrink-0 select-none ${className}`}
      />
    );
  }

  return (
    <img
      src={
        isDarkSurface
          ? "/assets/workzen-logo-dark.svg"
          : "/assets/workzen-logo-light.svg"
      }
      alt="Workzen"
      className={`h-9 w-auto shrink-0 select-none ${className}`}
    />
  );
}

export default WorkzenBrand;
