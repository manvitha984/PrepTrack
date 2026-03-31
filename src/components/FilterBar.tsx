import { Problem, ProblemFilters } from "@/types/problem";

interface FilterBarProps {
  problems: Problem[];
  search: string;
  onSearchChange: (value: string) => void;
  filters: ProblemFilters;
  onFiltersChange: (value: ProblemFilters) => void;
}

export function FilterBar({
  problems,
  search,
  onSearchChange,
  filters,
  onFiltersChange,
}: FilterBarProps) {
  const topics = Array.from(new Set(problems.map((p) => p.topic))).sort();

  const controlBase =
    "w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-100";

  return (
    <div className="grid gap-3 md:grid-cols-5">
      <div className="md:col-span-1">
        <label className="sr-only" htmlFor="problems-search">
          Search
        </label>
        <input
          id="problems-search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title…"
          className={`${controlBase} placeholder:text-slate-400 dark:placeholder:text-slate-500`}
        />
      </div>

      <div>
        <label className="sr-only" htmlFor="filter-topic">
          Topic
        </label>
        <select
          id="filter-topic"
          value={filters.topic}
          onChange={(e) => onFiltersChange({ ...filters, topic: e.target.value })}
          className={controlBase}
        >
          <option>All</option>
          {topics.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="sr-only" htmlFor="filter-difficulty">
          Difficulty
        </label>
        <select
          id="filter-difficulty"
          value={filters.difficulty}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              difficulty: e.target.value as ProblemFilters["difficulty"],
            })
          }
          className={controlBase}
        >
          <option>All</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>

      <div>
        <label className="sr-only" htmlFor="filter-status">
          Status
        </label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              status: e.target.value as ProblemFilters["status"],
            })
          }
          className={controlBase}
        >
          <option>All</option>
          <option>Solved</option>
          <option>Revising</option>
          <option>Weak</option>
        </select>
      </div>

      <div>
        <label className="sr-only" htmlFor="filter-mistakeType">
          Mistake type
        </label>
        <select
          id="filter-mistakeType"
          value={filters.mistakeType}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              mistakeType: e.target.value as ProblemFilters["mistakeType"],
            })
          }
          className={controlBase}
        >
          <option>All</option>
          <option>Edge Case</option>
          <option>Logic Error</option>
          <option>Optimization Issue</option>
          <option>Syntax / Implementation</option>
          <option>Conceptual Gap</option>
        </select>
      </div>
    </div>
  );
}