import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useStore } from "../../../store/useStore";
import type { Theme } from "../../../types";

const CYCLE: Theme[] = ["light", "dark", "system"];

const ICONS = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

const LABELS = {
  light: "Light",
  dark: "Dark",
  system: "System",
} as const;

const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useStore();

  const handleClick = () => {
    const next = CYCLE[(CYCLE.indexOf(theme) + 1) % CYCLE.length];
    setTheme(next);
  };

  const Icon = ICONS[theme];

  return (
    <button
      onClick={handleClick}
      title={`Theme: ${LABELS[theme]} — click to cycle`}
      className="relative group flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-accent/50 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-accent hover:text-foreground"
    >
      <span key={theme} className="animate-theme-icon">
        <Icon className="h-4 w-4" />
      </span>
      <span className="pointer-events-none absolute -bottom-9 left-1/2 -translate-x-1/2 scale-0 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[10px] font-medium text-background transition-transform group-hover:scale-100">
        {LABELS[theme]}
      </span>
    </button>
  );
};

export default ThemeToggle;
