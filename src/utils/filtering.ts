import { Problem, ProblemFilters } from "@/types/problem";

export function filterProblems(
  problems: Problem[],
  search: string,
  filters: ProblemFilters
): Problem[] {
  const q = search.trim().toLowerCase();

  return problems.filter((p) => {
    const matchesSearch = q.length === 0 || p.title.toLowerCase().includes(q);
    const matchesTopic =
      filters.topic === "All" || p.topic.toLowerCase() === filters.topic.toLowerCase();
    const matchesDifficulty =
      filters.difficulty === "All" || p.difficulty === filters.difficulty;
    const matchesStatus = filters.status === "All" || p.status === filters.status;
    const matchesMistake =
      filters.mistakeType === "All" || p.mistakeType === filters.mistakeType;

    return (
      matchesSearch &&
      matchesTopic &&
      matchesDifficulty &&
      matchesStatus &&
      matchesMistake
    );
  });
}