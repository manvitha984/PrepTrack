import { Problem, ReviewRating } from "@/types/problem";
import { getDaysUntilDue } from "@/utils/revision";

interface RevisionListProps {
  dueProblems: Problem[];
  onReview: (id: string, rating: ReviewRating) => void;
}

function dueText(days: number | null) {
  if (days === null) return "No due date";
  if (days < 0) return `Overdue by ${Math.abs(days)} day(s)`;
  if (days === 0) return "Due today";
  return `Due in ${days} day(s)`;
}

const btnBase =
  "rounded-lg border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-400 dark:border-slate-700";

export function RevisionList({ dueProblems, onReview }: RevisionListProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">Revise Today</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Rate your recall: Hard / Good / Easy
          </p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {dueProblems.length} due
        </p>
      </div>

      {dueProblems.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          No revisions due right now. Keep solving.
        </p>
      ) : (
        <div className="mt-3 grid gap-3">
          {dueProblems.map((problem) => {
            const days = getDaysUntilDue(problem);

            return (
              <div
                key={problem.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{problem.title}</p>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                    {problem.topic} • {problem.mistakeType} • {dueText(days)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => onReview(problem.id, 3)}
                    className={`${btnBase} border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100`}
                  >
                    Hard
                  </button>
                  <button
                    onClick={() => onReview(problem.id, 4)}
                    className={`${btnBase} border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-100`}
                  >
                    Good
                  </button>
                  <button
                    onClick={() => onReview(problem.id, 5)}
                    className={`${btnBase} border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:bg-sky-900/20 dark:text-sky-100`}
                  >
                    Easy
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}