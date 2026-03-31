"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const linkClass = (path: string) =>
    [
      "rounded-md px-3 py-2 text-sm font-semibold transition",
      pathname === path
        ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
        : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
    ].join(" ");

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_45%),radial-gradient(circle_at_top_right,#fef3c7,transparent_45%),linear-gradient(to_bottom,#f8fafc,#eef2ff)] text-slate-900 dark:bg-[radial-gradient(circle_at_top_left,#0f172a,transparent_45%),radial-gradient(circle_at_top_right,#1e293b,transparent_45%),linear-gradient(to_bottom,#020617,#0b1120)] dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-xl font-black tracking-tight">PrepTrack</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Learn, analyze mistakes, revise intelligently
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className={linkClass("/")}>
              Dashboard
            </Link>
            <Link href="/problems" className={linkClass("/problems")}>
              Problems
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}