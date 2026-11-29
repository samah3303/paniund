"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md";
}

export default function ThemeToggle({
  className = "",
  showLabel = false,
  size = "md",
}: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  const buttonSize =
    size === "sm"
      ? "h-9 w-9 rounded-[4px]"
      : "h-9 px-2.5 rounded-[4px]";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`inline-flex items-center justify-center gap-2 border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-300 hover:border-cyan-500/40 dark:hover:border-cyan-400/40 hover:bg-cyan-50/70 dark:hover:bg-cyan-950/40 transition-colors duration-200 cursor-pointer tap-active shadow-xs ${buttonSize} ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
      )}
      {showLabel && (
        <span className="text-xs font-medium">
          {isDark ? "Light" : "Dark"}
        </span>
      )}
    </button>
  );
}
