import { Problem } from "@/types/problem";
import { createInitialSrs } from "@/utils/revision";

const PROBLEMS_KEY = "preptrack-problems-v1";
const LEGACY_PROBLEMS_KEY = "preptrack";
const THEME_KEY = "preptrack-theme-v1";

export type AppTheme = "light" | "dark";

function nowIso() {
  return new Date().toISOString();
}

function makeId() {
  return Math.random().toString(36).slice(2, 11);
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function asString(v: unknown, fallback: string) {
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

function asNumber(v: unknown, fallback: number) {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function asDifficulty(v: unknown): Problem["difficulty"] {
  return v === "Easy" || v === "Medium" || v === "Hard" ? v : "Medium";
}

function asStatus(v: unknown): Problem["status"] {
  return v === "Solved" || v === "Revising" || v === "Weak" ? v : "Solved";
}

function asMistakeType(v: unknown): Problem["mistakeType"] {
  return v === "Edge Case" ||
    v === "Logic Error" ||
    v === "Optimization Issue" ||
    v === "Syntax / Implementation" ||
    v === "Conceptual Gap"
    ? v
    : "Logic Error";
}

function asConfidence(v: unknown): Problem["confidence"] {
  const n = asNumber(v, 3);
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) return n;
  return 3;
}

function migrateProblem(raw: unknown): Problem | null {
  if (!isRecord(raw)) return null;

  const timestamp = nowIso();

  const id = asString(raw.id, makeId());
  const title = asString(raw.title, "");
  const topic = asString(raw.topic, "Arrays");
  const difficulty = asDifficulty(raw.difficulty);
  const status = asStatus(raw.status);
  const confidence = asConfidence(raw.confidence);
  const notes = asString(raw.notes, "");
  const mistakeType = asMistakeType(raw.mistakeType);
  const improvementNote =
    typeof raw.improvementNote === "string" ? raw.improvementNote : undefined;

  const solvedAt = asString(raw.solvedAt, timestamp);
  const lastRevised = asString(raw.lastRevised, solvedAt);
  const revisionCount = Math.max(0, Math.floor(asNumber(raw.revisionCount, 0)));

  const createdAt = asString(raw.createdAt, timestamp);
  const updatedAt = asString(raw.updatedAt, timestamp);

  const hasSrs =
    typeof raw.nextDueAt === "string" &&
    typeof raw.lastReviewedAt === "string" &&
    typeof raw.easeFactor === "number" &&
    typeof raw.intervalDays === "number" &&
    typeof raw.repetitions === "number" &&
    typeof raw.lapses === "number" &&
    Array.isArray(raw.reviewHistory);

  const srs = hasSrs
    ? {
        easeFactor: raw.easeFactor as number,
        intervalDays: raw.intervalDays as number,
        repetitions: raw.repetitions as number,
        lapses: raw.lapses as number,
        lastReviewedAt: raw.lastReviewedAt as string,
        nextDueAt: raw.nextDueAt as string,
        reviewHistory: raw.reviewHistory as Problem["reviewHistory"],
      }
    : createInitialSrs({
        solvedAtIso: lastRevised || solvedAt,
        difficulty,
        confidence,
        status,
        mistakeType,
      });

  return {
    id,
    title,
    topic,
    difficulty,
    status,
    confidence,
    notes,
    mistakeType,
    improvementNote,

    solvedAt,
    lastRevised,
    revisionCount,

    easeFactor: srs.easeFactor,
    intervalDays: srs.intervalDays,
    repetitions: srs.repetitions,
    lapses: srs.lapses,
    lastReviewedAt: srs.lastReviewedAt,
    nextDueAt: srs.nextDueAt,
    reviewHistory: srs.reviewHistory,

    createdAt,
    updatedAt,
  };
}

export function loadProblems(): Problem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw =
      localStorage.getItem(PROBLEMS_KEY) ??
      localStorage.getItem(LEGACY_PROBLEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map(migrateProblem).filter((p): p is Problem => Boolean(p));
  } catch {
    return [];
  }
}

export function saveProblems(problems: Problem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROBLEMS_KEY, JSON.stringify(problems));
}

export function loadTheme(): AppTheme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(THEME_KEY);
  return stored === "dark" ? "dark" : "light";
}

export function saveTheme(theme: AppTheme) {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_KEY, theme);
}