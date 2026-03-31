export type Difficulty = "Easy" | "Medium" | "Hard";
export type ProblemStatus = "Solved" | "Revising" | "Weak";
export type MistakeType =
  | "Edge Case"
  | "Logic Error"
  | "Optimization Issue"
  | "Syntax / Implementation"
  | "Conceptual Gap";

export type ReviewRating = 0 | 1 | 2 | 3 | 4 | 5;

export interface ReviewEvent {
  reviewedAt: string;
  rating: ReviewRating;
  easeFactor: number;
  intervalDays: number;
  nextDueAt: string;
}

export interface Problem {
  id: string;
  title: string;
  topic: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  confidence: 1 | 2 | 3 | 4 | 5;
  notes: string;
  mistakeType: MistakeType;
  improvementNote?: string;

  solvedAt: string;
  lastRevised: string;
  revisionCount: number;

  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  lastReviewedAt: string;
  nextDueAt: string;
  reviewHistory: ReviewEvent[];

  createdAt: string;
  updatedAt: string;
}

export interface ProblemInput {
  title: string;
  topic: string;
  difficulty: Difficulty;
  status: ProblemStatus;
  confidence: 1 | 2 | 3 | 4 | 5;
  notes: string;
  mistakeType: MistakeType;
  improvementNote?: string;
}

export interface ProblemFilters {
  topic: string;
  difficulty: "All" | Difficulty;
  status: "All" | ProblemStatus;
  mistakeType: "All" | MistakeType;
}