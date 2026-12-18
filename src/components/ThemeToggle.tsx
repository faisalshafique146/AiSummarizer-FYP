import { useTheme } from "../features/theme/useTheme";
import { useToast } from "./ui/useToast";

function MoonIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
      <path
        d="M20.25 15.4A8.25 8.25 0 0 1 8.6 3.75 8.25 8.25 0 1 0 20.25 15.4Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 2.75v2M12 19.25v2M21.25 12h-2M4.75 12h-2M18.54 5.46l-1.42 1.42M6.88 17.12l-1.42 1.42M18.54 18.54l-1.42-1.42M6.88 6.88 5.46 5.46"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function ThemeToggle() {
  const notify = useToast();
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      aria-label={label}
      aria-pressed={dark}
      className="theme-toggle"
      onClick={() => {
        toggleTheme();
        notify({ tone: "info", message: dark ? "Light mode enabled." : "Dark mode enabled." });
      }}
      title={label}
      type="button"
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

export default ThemeToggle;
