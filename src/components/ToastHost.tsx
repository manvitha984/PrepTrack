"use client";

import { useProblems } from "@/context/ProblemsContext";

export function ToastHost() {
  const ctx = useProblems();

  const toasts = Array.isArray(ctx?.toasts) ? ctx.toasts : [];

  return (
    <div className="fixed right-4 top-4 z-50 flex w-[320px] flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => ctx.removeToast(toast.id)}
          className={[
            "rounded-xl border px-4 py-3 text-left text-sm shadow-lg backdrop-blur transition hover:scale-[1.01]",
            toast.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-100"
              : toast.type === "error"
              ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-900/40 dark:text-rose-100"
              : "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-900/40 dark:text-sky-100",
          ].join(" ")}
        >
          {toast.text}
        </button>
      ))}
    </div>
  );
}