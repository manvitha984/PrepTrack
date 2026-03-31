import { MistakeType, Problem } from "@/types/problem";

export interface DashboardAnalytics {
  totalSolved: number;
  topicsBarData: Array<{ topic: string; count: number }>;
  mistakesPieData: Array<{ name: MistakeType; value: number }>;
  mostCommonMistake: MistakeType | null;
  weakTopics: string[];
  focusAreas: string[];
}

const MISTAKE_INSIGHTS: Record<MistakeType, string> = {
  "Edge Case": "You frequently miss edge cases. Practice boundary-value testing.",
  "Logic Error": "Logic mistakes are recurring. Dry-run your solution before coding.",
  "Optimization Issue": "Optimization issues are common. Revisit time-space tradeoff patterns.",
  "Syntax / Implementation": "Implementation slips are frequent. Slow down and validate syntax early.",
  "Conceptual Gap": "Conceptual gaps are visible. Re-learn the core pattern before new problems.",
};

export function computeAnalytics(problems: Problem[]): DashboardAnalytics {
  const totalSolved = problems.length;

  const topicMap = new Map<string, number>();
  const mistakeMap = new Map<MistakeType, number>();
  const topicConfidence = new Map<string, { sum: number; count: number }>();

  for (const p of problems) {
    topicMap.set(p.topic, (topicMap.get(p.topic) ?? 0) + 1);
    mistakeMap.set(p.mistakeType, (mistakeMap.get(p.mistakeType) ?? 0) + 1);

    const current = topicConfidence.get(p.topic) ?? { sum: 0, count: 0 };
    topicConfidence.set(p.topic, {
      sum: current.sum + p.confidence,
      count: current.count + 1,
    });
  }

  const topicsBarData = Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count);

  const mistakesPieData = Array.from(mistakeMap.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const mostCommonMistake =
    mistakesPieData.length > 0
      ? mistakesPieData.slice().sort((a, b) => b.value - a.value)[0].name
      : null;

  const weakTopics = Array.from(topicConfidence.entries())
    .map(([topic, data]) => ({ topic, avg: data.sum / data.count }))
    .filter((x) => x.avg <= 2.5)
    .map((x) => x.topic);

  const focusAreas: string[] = [];
  if (mostCommonMistake && (mistakeMap.get(mostCommonMistake) ?? 0) >= 2) {
    focusAreas.push(MISTAKE_INSIGHTS[mostCommonMistake]);
  }
  if (weakTopics.length > 0) {
    focusAreas.push(`Weak topics detected: ${weakTopics.join(", ")}. Schedule targeted revision.`);
  }
  if (focusAreas.length === 0) {
    focusAreas.push("Great momentum. Keep consistent revision and reflection notes.");
  }

  return {
    totalSolved,
    topicsBarData,
    mistakesPieData,
    mostCommonMistake,
    weakTopics,
    focusAreas,
  };
}