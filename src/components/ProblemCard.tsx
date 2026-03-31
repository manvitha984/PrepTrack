import { Problem, ReviewRating } from "@/types/problem";
import { getDaysUntilDue } from "@/utils/revision";

interface ProblemCardProps {
  problem: Problem;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onReview: (id: string, rating: ReviewRating) => void;
  revisionDue: boolean;
}

function nextRevisionText(days: number | null) {
  if (days === null) return "No due date";
  if (days < 0) return `Overdue by ${Math.abs(days)} day(s)`;
  if (days === 0) return "Due today";
  return `Due in ${days} day(s)`;
}

function statusBadgeClass(status: Problem["status"]) {
  if (status === "Weak") {
    return "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-700 dark:bg-rose-900/20 dark:text-rose-100";
  }
  if (status === "Revising") {
    return "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-900/20 dark:text-sky-100";
  }
  return "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-100";
}

export function ProblemCard({
  problem,
  onEdit,
  onDelete,
  onReview,
  revisionDue,
}: ProblemCardProps) {
  const days = getDaysUntilDue(problem);

  const cardClass = [
    "group rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur transition",
    "hover:-translate-y-0.5 hover:shadow-md",
    "dark:bg-slate-900/55",
    revisionDue
      ? "border-amber-300 dark:border-amber-700"
      : "border-slate-200 dark:border-slate-800",
  ].join(" ");

  const pillClass =
    "rounded-full border border-slate-200 bg-white/70 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-200";

  const btnBase =
    "rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400";
  const btnNeutral =
    `${btnBase} border-slate-200 bg-white/70 text-slate-900 hover:bg-white dark:border-slate-700 dark:bg-slate-950/30 dark:text-slate-100 dark:hover:bg-slate-950/50`;
  const btnDanger =
    `${btnBase} border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-900/20 dark:text-rose-200 dark:hover:bg-rose-900/30`;

  const reviewBtnBase =
    "rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400";

  return (
    <article className={cardClass}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-black tracking-tight">
            {problem.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={pillClass}>{problem.topic}</span>
            <span className={pillClass}>{problem.difficulty}</span>

            {revisionDue ? (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100">
                Due
              </span>
            ) : null}
          </div>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Next revision: {nextRevisionText(days)}
          </p>
        </div>

        <span
          className={[
            "shrink-0 rounded-full border px-3 py-1 text-xs font-bold",
            statusBadgeClass(problem.status),
          ].join(" ")}
        >
          {problem.status}
        </span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-950/30">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Confidence
          </p>
          <p className="mt-1 text-sm font-bold">
            {problem.confidence}/5
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-950/30">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Mistake Type
          </p>
          <p className="mt-1 text-sm font-bold">
            {problem.mistakeType}
          </p>
        </div>
      </div>

      {problem.notes ? (
        <p className="mt-3 line-clamp-3 text-sm text-slate-700 dark:text-slate-300">
          {problem.notes}
        </p>
      ) : null}

      {problem.improvementNote ? (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Next time: <span className="font-semibold">{problem.improvementNote}</span>
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={() => onEdit(problem.id)} className={btnNeutral}>
          Edit
        </button>

        <button onClick={() => onDelete(problem.id)} className={btnDanger}>
          Delete
        </button>

        {revisionDue ? (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => onReview(problem.id, 3)}
              className={`${reviewBtnBase} border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100 dark:hover:bg-amber-900/30`}
            >
              Hard
            </button>
            <button
              onClick={() => onReview(problem.id, 4)}
              className={`${reviewBtnBase} border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-100 dark:hover:bg-emerald-900/30`}
            >
              Good
            </button>
            <button
              onClick={() => onReview(problem.id, 5)}
              className={`${reviewBtnBase} border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-900/20 dark:text-sky-100 dark:hover:bg-sky-900/30`}
            >
              Easy
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}