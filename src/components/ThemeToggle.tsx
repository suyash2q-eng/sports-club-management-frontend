import { Icon } from "@/components/ui/Icon";
import { useTheme } from "@/features/theme/ThemeContext";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolved, toggle } = useTheme();
  const nextTheme = resolved === "dark" ? "light" : "dark";

  return (
    <button
      className={className}
      data-testid="theme-toggle"
      type="button"
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={resolved === "dark"}
      title={`Switch to ${nextTheme} theme`}
      onClick={toggle}
    >
      <Icon name={resolved === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  );
}
