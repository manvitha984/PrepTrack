import { Problem, ReviewEvent, ReviewRating } from "@/types/problem";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfLocalDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDaysLocal(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function clamp(min: number, value: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function safeNumber(v: unknown, fallback: number) {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function getNextRevisionDueDate(problem: Problem): Date | null {
  if (!problem.nextDueAt) return null;
  const d = new Date(problem.nextDueAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function getDaysUntilDue(problem: Problem): number | null {
  const due = getNextRevisionDueDate(problem);
  if (!due) return null;

  const today = startOfLocalDay(new Date());
  const dueDay = startOfLocalDay(due);

  return Math.round((dueDay.getTime() - today.getTime()) / MS_PER_DAY);
}

export function isDueTodayOrEarlier(problem: Problem): boolean {
  const days = getDaysUntilDue(problem);
  return days !== null && days <= 0;
}

export function getDueProblems(problems: Problem[]): Problem[] {
  return problems
    .filter(isDueTodayOrEarlier)
    .sort((a, b) => {
      const da = getDaysUntilDue(a) ?? 0;
      const db = getDaysUntilDue(b) ?? 0;
      if (da !== db) return da - db;
      return a.title.localeCompare(b.title);
    });
}

export function createInitialSrs(params: {
  solvedAtIso: string;
  difficulty: Problem["difficulty"];
  confidence: Problem["confidence"];
  status: Problem["status"];
  mistakeType: Problem["mistakeType"];
}): Pick<
  Problem,
  | "easeFactor"
  | "intervalDays"
  | "repetitions"
  | "lapses"
  | "lastReviewedAt"
  | "nextDueAt"
  | "reviewHistory"
> {
  const solvedAt = new Date(params.solvedAtIso);
  const anchorDay = startOfLocalDay(
    Number.isNaN(solvedAt.getTime()) ? new Date() : solvedAt
  );

  const easeFactor = 2.5;
  const intervalDays = 1;
  const nextDueAt = addDaysLocal(anchorDay, intervalDays).toISOString();

  return {
    easeFactor,
    intervalDays,
    repetitions: 0,
    lapses: 0,
    lastReviewedAt: params.solvedAtIso,
    nextDueAt,
    reviewHistory: [],
  };
}

export function applyReview(
  problem: Problem,
  rating: ReviewRating,
  reviewedAtIso: string = new Date().toISOString()
): Pick<
  Problem,
  | "easeFactor"
  | "intervalDays"
  | "repetitions"
  | "lapses"
  | "lastReviewedAt"
  | "nextDueAt"
  | "reviewHistory"
  | "revisionCount"
  | "lastRevised"
> {
  const prevEF = clamp(1.3, safeNumber(problem.easeFactor, 2.5), 3.5);
  const prevInterval = Math.max(1, Math.round(problem.intervalDays || 1));
  const prevReps = Math.max(0, problem.repetitions || 0);

  let intervalDays = prevInterval;
  let repetitions = prevReps;

  if (rating < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(prevInterval * prevEF);
    repetitions += 1;
  }

  const nextDueAt = addDaysLocal(
    startOfLocalDay(new Date(reviewedAtIso)),
    intervalDays
  ).toISOString();

  const historyEntry: ReviewEvent = {
    reviewedAt: reviewedAtIso,
    rating,
    easeFactor: prevEF,
    intervalDays,
    nextDueAt,
  };

  return {
    easeFactor: prevEF,
    intervalDays,
    repetitions,
    lapses: problem.lapses,
    lastReviewedAt: reviewedAtIso,
    nextDueAt,
    reviewHistory: [...(problem.reviewHistory || []), historyEntry],
    revisionCount: (problem.revisionCount ?? 0) + 1,
    lastRevised: reviewedAtIso,
  };
}