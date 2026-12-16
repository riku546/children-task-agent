"use client";

import { useEffect, useState } from "react";
import {
  FIRST_GRADE_INDEX,
  formatManYen,
  HIGH_INDEX,
  indexLabel,
  JUNIOR_INDEX,
  peakYear,
  type TimelineYear
} from "@/lib/roadmap-cost";

const childColors = ["bg-emerald-700", "bg-emerald-400", "bg-emerald-200"];
const axisLabels: Record<number, string> = {
  0: "誕生",
  [FIRST_GRADE_INDEX]: "小1",
  [JUNIOR_INDEX]: "中1",
  [HIGH_INDEX]: "高1"
};

function describeChildren(year: TimelineYear) {
  return year.childIndexes
    .map((index, child) => (index === null ? null : `${child + 1}人目 ${indexLabel(index)}`))
    .filter(Boolean)
    .join("・");
}

type Props = { timeline: TimelineYear[]; nowYear: number | null };

export function CostChart({ timeline, nowYear }: Props) {
  const peak = peakYear(timeline);
  const peakIndex = peak?.year ?? 0;
  const [selected, setSelected] = useState(peakIndex);

  // 条件を変えたら、新しい山の年を選び直す
  useEffect(() => {
    setSelected(peakIndex);
  }, [peakIndex]);

  if (!peak) return null;
  const current = timeline.find((year) => year.year === selected) ?? peak;
  const childCount = peak.costs.length;

  return (
    <div>
      <div className="rounded-md bg-emerald-50 px-3 py-2.5 text-sm" aria-live="polite">
        <p className="text-zinc-700">
          {describeChildren(current)}
          {current.year === peakIndex ? (
            <span className="ml-2 rounded bg-rose-700 px-1.5 py-0.5 text-xs font-bold text-white">
              費用の山
            </span>
          ) : null}
        </p>
        <p className="mt-0.5 font-bold text-zinc-950">
          年 約{formatManYen(current.total)}（月 約{formatManYen(current.total / 12)}）
        </p>
      </div>

      <div className="mt-3 flex h-44 items-stretch">
        {timeline.map((year) => (
          <button
            key={year.year}
            type="button"
            aria-pressed={year.year === current.year}
            aria-label={`${describeChildren(year)} 年 約${formatManYen(year.total)}`}
            onClick={() => setSelected(year.year)}
            className="focus-ring flex min-w-0 flex-1 flex-col justify-end px-px"
          >
            <span
              className={`flex flex-col-reverse overflow-hidden rounded-t-sm ${
                year.year === current.year ? "outline outline-2 outline-rose-600" : ""
              }`}
              style={{ height: `${(year.total / peak.total) * 96}%` }}
            >
              {year.costs.map((cost, child) => (
                <span
                  key={child}
                  className={childColors[child]}
                  style={{ height: `${(cost / year.total) * 100}%` }}
                />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="flex border-t border-zinc-300 pt-1 text-xs text-zinc-600" aria-hidden="true">
        {timeline.map((year) => (
          <span key={year.year} className="relative h-4 min-w-0 flex-1">
            <span
              className={`absolute top-0 whitespace-nowrap ${
                year.year === timeline[0].year ? "left-0" : "left-1/2 -translate-x-1/2"
              } ${year.year === nowYear ? "font-bold text-rose-700" : ""}`}
            >
              {year.year === nowYear
                ? "いま"
                : nowYear !== null && year.year - nowYear < 2
                  ? null
                  : axisLabels[year.year]}
            </span>
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-zinc-600">
        <span className="flex gap-3">
          {Array.from({ length: childCount }, (_, child) => (
            <span key={child} className="inline-flex items-center gap-1">
              <span className={`size-3 rounded-sm ${childColors[child]}`} />
              {child + 1}人目
            </span>
          ))}
        </span>
        <span>棒をタップするとその年の内訳</span>
      </div>
    </div>
  );
}
