"use client";

import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { preference, toggleTheme } = useTheme();

  const label =
    preference === "light"
      ? "Tema: Terang (klik untuk Gelap)"
      : preference === "dark"
        ? "Tema: Gelap (klik untuk Sistem)"
        : "Tema: Sistem (klik untuk Terang)";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`w-9 h-9 rounded-xl border border-border-subtle bg-surface text-text-primary hover:bg-subtle flex items-center justify-center transition cursor-pointer shrink-0 ${className}`}
    >
      {preference === "dark" ? (
        <Moon className="w-4 h-4 text-blue-400" />
      ) : preference === "light" ? (
        <Sun className="w-4 h-4 text-amber-500" />
      ) : (
        <Monitor className="w-4 h-4 text-brand" />
      )}
    </button>
  );
}
