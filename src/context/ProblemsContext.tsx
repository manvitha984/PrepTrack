"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Problem, ProblemInput, ReviewRating } from "@/types/problem";
import { AppTheme, loadProblems, loadTheme, saveProblems, saveTheme } from "@/utils/storage";
import { applyReview, createInitialSrs } from "@/utils/revision";

type ToastType = "success" | "info" | "error";

interface ToastMessage {
  id: string;
  text: string;
  type: ToastType;
}

interface ProblemsContextType {
  problems: Problem[];
  theme: AppTheme;
  toasts: ToastMessage[];

  addProblem: (input: ProblemInput) => void;
  updateProblem: (id: string, input: ProblemInput) => void;
  deleteProblem: (id: string) => void;
  markAsRevised: (id: string, rating: ReviewRating) => void;

  setTheme: (theme: AppTheme) => void;
  removeToast: (id: string) => void;
}

const ProblemsContext = createContext<ProblemsContextType | undefined>(undefined);

function nowIso() {
  return new Date().toISOString();
}

function makeId() {
  return Math.random().toString(36).slice(2, 11);
}

export function ProblemsProvider({ children }: { children: React.ReactNode }) {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [theme, setThemeState] = useState<AppTheme>("light");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load initial data
  useEffect(() => {
    setProblems(loadProblems());
    setThemeState(loadTheme());
  }, []);

  // Persist problems
  useEffect(() => {
    saveProblems(problems);
  }, [problems]);

  // Apply + persist theme
  useEffect(() => {
    saveTheme(theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Toast system
  function pushToast(text: string, type: ToastType = "info") {
    const id = makeId();

    setToasts((prev) => [...prev, { id, text, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }

  function removeToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  // CRUD
  function addProblem(input: ProblemInput) {
    const timestamp = nowIso();

    const srs = createInitialSrs({
      solvedAtIso: timestamp,
      difficulty: input.difficulty,
      confidence: input.confidence,
      status: input.status,
      mistakeType: input.mistakeType,
    });

    const problem: Problem = {
      id: makeId(),
      ...input,

      solvedAt: timestamp,
      lastRevised: timestamp,
      revisionCount: 0,

      ...srs,

      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setProblems((prev) => [problem, ...prev]);
    pushToast("Problem added", "success");
  }

  function updateProblem(id: string, input: ProblemInput) {
    const timestamp = nowIso();

    setProblems((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...input, updatedAt: timestamp }
          : p
      )
    );

    pushToast("Problem updated", "success");
  }

  function deleteProblem(id: string) {
    setProblems((prev) => prev.filter((p) => p.id !== id));
    pushToast("Problem deleted", "info");
  }

  function markAsRevised(id: string, rating: ReviewRating) {
    const reviewedAt = nowIso();

    setProblems((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...applyReview(p, rating, reviewedAt),
              updatedAt: reviewedAt,
            }
          : p
      )
    );

    pushToast("Revision saved", "success");
  }

  function setTheme(themeValue: AppTheme) {
    setThemeState(themeValue);
  }

  const value = useMemo(
    () => ({
      problems,
      theme,
      toasts,
      addProblem,
      updateProblem,
      deleteProblem,
      markAsRevised,
      setTheme,
      removeToast,
    }),
    [problems, theme, toasts]
  );

  return (
    <ProblemsContext.Provider value={value}>
      {children}
    </ProblemsContext.Provider>
  );
}

export function useProblems() {
  const ctx = useContext(ProblemsContext);
  if (!ctx) {
    throw new Error("useProblems must be used inside ProblemsProvider");
  }
  return ctx;
}