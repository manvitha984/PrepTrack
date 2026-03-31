"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Cell,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
  Legend,
} from "recharts";
import { DashboardAnalytics } from "@/utils/analytics";
import { useProblems } from "@/context/ProblemsContext";
import type { Difficulty } from "@/types/problem";

interface DashboardStatsProps {
  analytics: DashboardAnalytics;
  dueCount: number;
}

const SOFT_PALETTE = [
  "#38bdf8", // sky
  "#34d399", // emerald
  "#fbbf24", // amber
  "#fb7185", // rose
  "#a78bfa", // violet
  "#f472b6", // pink
  "#60a5fa", // blue
  "#22c55e", // green
];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Easy: "#34d399",
  Medium: "#fbbf24",
  Hard: "#fb7185",
};

function formatInt(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);
}

function clamp(min: number, v: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function sumValues(data: Array<{ value: number }>) {
  return data.reduce(
    (acc, x) => acc + (Number.isFinite(x.value) ? x.value : 0),
    0
  );
}

function percent(value: number, total: number) {
  if (!Number.isFinite(total) || total <= 0) return "0%";
  return `${Math.round((value / total) * 100)}%`;
}

function Card({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold tracking-tight">{title}</h3>
          {subtitle ? (
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {subtitle}
            </p>
          ) : null}
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function StatCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {title}
      </p>
      <p className="mt-2 text-2xl font-black leading-none">{value}</p>
      {hint ? (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{hint}</p>
      ) : null}
    </div>
  );
}

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-70 items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
      {text}
    </div>
  );
}

function PieTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ name?: string; value?: number }>;
  total: number;
}) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0];
  const name = String(item.name ?? "Unknown");
  const value = Number(item.value ?? 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-950/95">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {name}
      </p>
      <p className="mt-1 text-sm font-bold">
        {formatInt(value)}{" "}
        <span className="text-slate-500 dark:text-slate-400">
          ({percent(value, total)})
        </span>
      </p>
    </div>
  );
}

function BarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number }>;
  label?: unknown;
}) {
  if (!active || !payload || payload.length === 0) return null;

  const value = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-950/95">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
        {String(label ?? "Topic")}
      </p>
      <p className="mt-1 text-sm font-bold">{formatInt(value)} solved</p>
    </div>
  );
}

export function DashboardStats({ analytics, dueCount }: DashboardStatsProps) {
  const { problems, theme } = useProblems();
  const isDark = theme === "dark";

  const axisColor = isDark ? "#cbd5e1" : "#334155";
  const gridColor = isDark ? "#334155" : "#e2e8f0";

  const totalSolved = Number.isFinite(analytics.totalSolved) ? analytics.totalSolved : 0;

  const mistakesData = analytics.mistakesPieData ?? [];
  const mistakesTotal = useMemo(() => sumValues(mistakesData), [mistakesData]);

  const topicsData = analytics.topicsBarData ?? [];

  const difficultyData = useMemo(() => {
    const base: Record<Difficulty, number> = { Easy: 0, Medium: 0, Hard: 0 };
    for (const p of problems ?? []) base[p.difficulty] += 1;
    return (Object.keys(base) as Difficulty[]).map((k) => ({ name: k, value: base[k] }));
  }, [problems]);

  const difficultyTotal = useMemo(() => sumValues(difficultyData), [difficultyData]);

  const doneCount = clamp(0, totalSolved - dueCount, totalSolved);
  const revisionData = useMemo(
    () => [{ name: "Revision", Done: doneCount, Due: Math.max(0, dueCount) }],
    [doneCount, dueCount]
  );

  const weakTopics = analytics.weakTopics ?? [];
  const focusAreas = analytics.focusAreas ?? [];

  const [activeMistakeIndex, setActiveMistakeIndex] = useState<number | null>(null);
  const [activeDifficultyIndex, setActiveDifficultyIndex] = useState<number | null>(null);

  return (
    <section className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Problems Solved"
          value={formatInt(totalSolved)}
          hint="Your overall logged progress"
        />
        <StatCard
          title="Due for Revision"
          value={formatInt(dueCount)}
          hint="Clear these first today"
        />
        <StatCard
          title="Most Common Mistake"
          value={analytics.mostCommonMistake ?? "N/A"}
          hint="Based on your mistake tags"
        />
        <StatCard
          title="Weak Topics"
          value={formatInt(weakTopics.length)}
          hint={weakTopics.length ? "Needs targeted practice" : "No weak topics detected"}
        />
        <StatCard
          title="Focus Areas"
          value={formatInt(focusAreas.length)}
          hint={focusAreas.length ? "Coaching suggestions" : "Keep the momentum"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Mistake Distribution"
          subtitle="Percent share by mistake type (hover for count + %)"
          right={
            <span className="rounded-full border border-slate-200 bg-white/70 px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
              {formatInt(mistakesTotal)} total
            </span>
          }
        >
          {mistakesData.length === 0 ? (
            <EmptyChart text="Add problems to see mistake patterns" />
          ) : (
            <div className="h-70">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mistakesData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    onMouseEnter={(_, idx) => setActiveMistakeIndex(idx)}
                    onMouseLeave={() => setActiveMistakeIndex(null)}
                    labelLine={false}
                    label={(p: { name?: string; percent?: number }) => {
                      const name = String(p.name ?? "");
                      const pct = Math.round((p.percent ?? 0) * 100);
                      return `${name} ${pct}%`;
                    }}
                  >
                    {mistakesData.map((_, i) => (
                      <Cell
                        key={`mist-${i}`}
                        fill={SOFT_PALETTE[i % SOFT_PALETTE.length]}
                        fillOpacity={
                          activeMistakeIndex === null || activeMistakeIndex === i ? 1 : 0.35
                        }
                        stroke={isDark ? "#0b1120" : "#ffffff"}
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={(p) => (
                      <PieTooltip {...(p as any)} total={mistakesTotal} />
                    )}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={22}
                    wrapperStyle={{ fontSize: 12, color: axisColor }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Difficulty Breakdown" subtitle="Easy / Medium / Hard distribution">
          {difficultyTotal === 0 ? (
            <EmptyChart text="Add problems to see difficulty distribution" />
          ) : (
            <div className="h-70">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={2}
                    onMouseEnter={(_, idx) => setActiveDifficultyIndex(idx)}
                    onMouseLeave={() => setActiveDifficultyIndex(null)}
                    labelLine={false}
                    label={(p: { percent?: number }) => {
                      const pct = Math.round((p.percent ?? 0) * 100);
                      return pct > 0 ? `${pct}%` : "";
                    }}
                  >
                    {difficultyData.map((d, i) => (
                      <Cell
                        key={`diff-${d.name}-${i}`}
                        fill={DIFFICULTY_COLORS[d.name as Difficulty]}
                        fillOpacity={
                          activeDifficultyIndex === null || activeDifficultyIndex === i ? 1 : 0.35
                        }
                        stroke={isDark ? "#0b1120" : "#ffffff"}
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={(p) => (
                      <PieTooltip {...(p as any)} total={difficultyTotal} />
                    )}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={22}
                    wrapperStyle={{ fontSize: 12, color: axisColor }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Problems Solved per Topic" subtitle="Sorted high → low">
          {topicsData.length === 0 ? (
            <EmptyChart text="Add problems to see topic progress" />
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topicsData}
                  margin={{ top: 8, right: 10, left: 0, bottom: 40 }}
                >
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="topic"
                    tick={{ fill: axisColor, fontSize: 12 }}
                    interval={0}
                    angle={-30}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis tick={{ fill: axisColor, fontSize: 12 }} allowDecimals={false} />
                  <Tooltip content={(p) => <BarTooltip {...(p as any)} />} />
                  <Bar
                    dataKey="count"
                    name="Solved"
                    fill="#38bdf8"
                    radius={[10, 10, 0, 0]}
                    activeBar={{ fill: "#0ea5e9" }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Revision Status"
          subtitle="Due vs completed (up-to-date)"
          right={
            <span className="rounded-full border border-slate-200 bg-white/70 px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200">
              Done {formatInt(doneCount)} / {formatInt(totalSolved)}
            </span>
          }
        >
          {totalSolved === 0 ? (
            <EmptyChart text="Add problems to track revision status" />
          ) : (
            <div className="h-55">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={revisionData}
                  layout="vertical"
                  margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                >
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fill: axisColor, fontSize: 12 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 12 }} width={80} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12, color: axisColor }} />
                  <Bar dataKey="Done" stackId="a" fill="#34d399" radius={[10, 0, 0, 10]} />
                  <Bar dataKey="Due" stackId="a" fill="#fb7185" radius={[0, 10, 10, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Weak Topics" subtitle="Topics with low average confidence">
          {weakTopics.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No weak topics detected yet. Keep logging confidence honestly.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {weakTopics.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </Card>

        <Card title="Focus Areas" subtitle="Personalized suggestions to improve faster">
          {focusAreas.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Add a few more problems to unlock coaching suggestions.
            </p>
          ) : (
            <ul className="grid gap-2 text-sm text-slate-800 dark:text-slate-100">
              {focusAreas.slice(0, 6).map((line, i) => (
                <li
                  key={i}
                  className="rounded-xl border border-slate-200 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-950/30"
                >
                  {line}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </section>
  );
}