"use client";

import Link from "next/link";
import { DashboardStats } from "@/components/DashboardStats";
import { EmptyState } from "@/components/EmptyState";
import { RevisionList } from "@/components/RevisionList";
import { useProblems } from "@/context/ProblemsContext";
import { computeAnalytics } from "@/utils/analytics";
import { getDueProblems } from "@/utils/revision";

export default function DashboardPage() {
  const { problems, markAsRevised } = useProblems();

  if (!problems || problems.length === 0) {
    return (
      <div className="grid gap-4">
        <EmptyState
          title="No problems tracked yet"
          description="Start by adding your first DSA problem and record how you struggled."
        />
        <Link
          href="/problems"
          className="w-fit rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
        >
          Go to Problems
        </Link>
      </div>
    );
  }

  const analytics = computeAnalytics(problems);
  const dueProblems = getDueProblems(problems);

  return (
    <div className="grid gap-5">
      <DashboardStats
        analytics={analytics}
        dueCount={dueProblems.length}
      />
      <RevisionList
        dueProblems={dueProblems}
        onReview={markAsRevised}
      />
    </div>
  );
}