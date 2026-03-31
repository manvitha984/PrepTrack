"use client";

import { useProblems } from "../context/ProblemsContext";

export function ThemeToggle() {
  const { theme, setTheme } = useProblems();

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100"
    >
      {theme === "dark" ? "Light Mode" : "Dark Mode"}
    </button>
  );
}