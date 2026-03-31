"use client";

import { useEffect, useState } from "react";
import { Problem, ProblemInput } from "@/types/problem";

interface AddProblemModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProblemInput) => void;
  initial?: Problem | null;
}

const initialForm: ProblemInput = {
  title: "",
  topic: "Arrays",
  difficulty: "Medium",
  status: "Solved",
  confidence: 3,
  notes: "",
  mistakeType: "Logic Error",
  improvementNote: "",
};

export function AddProblemModal({
  open,
  onClose,
  onSubmit,
  initial,
}: AddProblemModalProps) {
  const [form, setForm] = useState<ProblemInput>(initialForm);

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title,
        topic: initial.topic,
        difficulty: initial.difficulty,
        status: initial.status,
        confidence: initial.confidence,
        notes: initial.notes,
        mistakeType: initial.mistakeType,
        improvementNote: initial.improvementNote ?? "",
      });
      return;
    }
    setForm(initialForm);
  }, [initial, open]);

  if (!open) return null;

  const labelClass = "text-xs font-semibold text-slate-600 dark:text-slate-300";
  const controlClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none ring-sky-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-950";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black">{initial ? "Edit Problem" : "Add Problem"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-2 py-1 text-sm dark:border-slate-700"
          >
            Close
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.title.trim()) return;

            onSubmit({
              ...form,
              title: form.title.trim(),
              topic: form.topic.trim(),
              improvementNote: form.improvementNote?.trim(),
            });

            onClose();
          }}
          className="grid gap-3 md:grid-cols-2"
        >
          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-title">
              Problem title
            </label>
            <input
              id="problem-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Longest Common Subsequence"
              className={controlClass}
            />
          </div>

          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-topic">
              Topic
            </label>
            <input
              id="problem-topic"
              required
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g. Dynamic Programming"
              className={controlClass}
            />
          </div>

          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-difficulty">
              Difficulty
            </label>
            <select
              id="problem-difficulty"
              value={form.difficulty}
              onChange={(e) =>
                setForm({
                  ...form,
                  difficulty: e.target.value as ProblemInput["difficulty"],
                })
              }
              className={controlClass}
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>

          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-status">
              Status
            </label>
            <select
              id="problem-status"
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as ProblemInput["status"],
                })
              }
              className={controlClass}
            >
              <option>Solved</option>
              <option>Revising</option>
              <option>Weak</option>
            </select>
          </div>

          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-mistakeType">
              Mistake type
            </label>
            <select
              id="problem-mistakeType"
              value={form.mistakeType}
              onChange={(e) =>
                setForm({
                  ...form,
                  mistakeType: e.target.value as ProblemInput["mistakeType"],
                })
              }
              className={controlClass}
            >
              <option>Edge Case</option>
              <option>Logic Error</option>
              <option>Optimization Issue</option>
              <option>Syntax / Implementation</option>
              <option>Conceptual Gap</option>
            </select>
          </div>

          <div className="grid gap-1">
            <label className={labelClass} htmlFor="problem-confidence">
              Confidence level
            </label>
            <select
              id="problem-confidence"
              value={form.confidence}
              onChange={(e) =>
                setForm({
                  ...form,
                  confidence: Number(e.target.value) as ProblemInput["confidence"],
                })
              }
              className={controlClass}
            >
              <option value={1}>1 - Very Low</option>
              <option value={2}>2 - Low</option>
              <option value={3}>3 - Medium</option>
              <option value={4}>4 - Good</option>
              <option value={5}>5 - High</option>
            </select>
          </div>

          <div className="grid gap-1 md:col-span-2">
            <label className={labelClass} htmlFor="problem-notes">
              Notes
            </label>
            <textarea
              id="problem-notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Notes about approach, failed attempts, key insight..."
              className={`${controlClass} min-h-24`}
            />
          </div>

          <div className="grid gap-1 md:col-span-2">
            <label className={labelClass} htmlFor="problem-improvementNote">
              Improvement (next time)
            </label>
            <textarea
              id="problem-improvementNote"
              value={form.improvementNote}
              onChange={(e) => setForm({ ...form, improvementNote: e.target.value })}
              placeholder="What would you do differently next time? (optional)"
              className={`${controlClass} min-h-20`}
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white transition hover:bg-slate-700 md:col-span-2 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          >
            {initial ? "Update Problem" : "Save Problem"}
          </button>
        </form>
      </div>
    </div>
  );
}