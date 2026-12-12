"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Aktifkan Light Mode" : "Aktifkan Dark Mode"}
      title={isDark ? "Light Mode" : "Dark Mode"}
      className={`w-9 h-9 rounded-xl border border-border-subtle bg-surface text-text-primary hover:bg-subtle flex items-center justify-center transition cursor-pointer shrink-0 ${className}`}
    >
      {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
