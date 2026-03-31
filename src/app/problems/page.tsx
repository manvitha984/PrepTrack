"use client";

import { useMemo, useState } from "react";
import { AddProblemModal } from "@/components/AddProblemModal";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import { ProblemCard } from "@/components/ProblemCard";
import { useProblems } from "@/context/ProblemsContext";
import { Problem, ProblemFilters, ProblemInput } from "@/types/problem";
import { filterProblems } from "@/utils/filtering";
import { isDueTodayOrEarlier } from "@/utils/revision";

const defaultFilters: ProblemFilters = {
  topic: "All",
  difficulty: "All",
  status: "All",
  mistakeType: "All",
};

export default function ProblemsPage() {
  const { problems, addProblem, updateProblem, deleteProblem, markAsRevised } =
    useProblems();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<ProblemFilters>(defaultFilters);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Problem | null>(null);

  const filtered = useMemo(
    () => filterProblems(problems || [], search, filters),
    [problems, search, filters]
  );

  function handleCreate(data: ProblemInput) {
    addProblem(data);
  }

  function handleUpdate(data: ProblemInput) {
    if (!editing) return;
    updateProblem(editing.id, data);
  }

  const buttonPrimary =
    "rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white";

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-slate-200 bg-white/60 p-5 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl font-black tracking-tight">Problems</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Track solved problems, mistakes, confidence, and revision readiness.
            </p>
          </div>

          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className={buttonPrimary}
          >
            Add Problem
          </button>
        </div>

        <div className="mt-4">
          <FilterBar
            problems={problems || []}
            search={search}
            onSearchChange={setSearch}
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching problems"
          description="Try changing filters or add a new problem entry."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((problem) => (
            <ProblemCard
              key={problem.id}
              problem={problem}
              onEdit={(id) => {
                const target = problems?.find((p) => p.id === id) ?? null;
                setEditing(target);
                setModalOpen(true);
              }}
              onDelete={deleteProblem}
              onReview={markAsRevised}
              revisionDue={isDueTodayOrEarlier(problem)}
            />
          ))}
        </div>
      )}

      <AddProblemModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        initial={editing}
        onSubmit={editing ? handleUpdate : handleCreate}
      />
    </div>
  );
}