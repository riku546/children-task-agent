"use client";

import { Camera, ChevronDown } from "lucide-react";
import Link from "next/link";
import { childYearCost, formatManYen, type SchoolChoice } from "@/lib/roadmap-cost";
import { type RoadmapStage, roadmapStages, visibleItems } from "@/lib/roadmap-stages";

function stageCost(stage: RoadmapStage, schools: SchoolChoice) {
  let total = 0;
  for (let index = stage.start; index < stage.end; index += 1) {
    total += childYearCost(index, schools);
  }
  return total / (stage.end - stage.start);
}

type Props = {
  schools: SchoolChoice;
  dualIncome: boolean;
  /** いまの時期にいる子ども。stage.id → 「1人目」など */
  currentStages: Record<string, string>;
};

export function StageList({ schools, dualIncome, currentStages }: Props) {
  const costs = roadmapStages.map((stage) => stageCost(stage, schools));
  const max = Math.max(...costs);

  return (
    <ol className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200">
      {roadmapStages.map((stage, i) => {
        const current = currentStages[stage.id];
        const sections = [
          { title: "お金", items: stage.money },
          { title: "手続き", items: stage.procedures },
          { title: "届く書類", items: stage.documents },
          { title: "分担", items: stage.sharing }
        ]
          .map((section) => ({ ...section, items: visibleItems(section.items, dualIncome) }))
          .filter((section) => section.items.length > 0);
        return (
          <li key={stage.id}>
            <details className="group" open={Boolean(current)}>
              <summary className="focus-ring flex cursor-pointer list-none items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                <span className="w-14 shrink-0 text-sm font-bold text-zinc-950">{stage.label}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-600">
                    {stage.theme}
                    {current ? (
                      <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-bold text-white">
                        いまここ（{current}）
                      </span>
                    ) : null}
                    {stage.burdenPeak ? (
                      <span className="rounded bg-rose-700 px-1.5 py-0.5 font-bold text-white">
                        負担の山
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1.5 block h-2 rounded-full bg-zinc-100">
                    <span
                      className="block h-2 rounded-full bg-emerald-600"
                      style={{ width: `${(costs[i] / max) * 100}%` }}
                    />
                  </span>
                </span>
                <span className="w-16 shrink-0 text-right text-sm font-bold tabular-nums text-zinc-900">
                  {formatManYen(costs[i])}
                </span>
                <ChevronDown
                  size={16}
                  className="shrink-0 text-zinc-500 transition group-open:rotate-180"
                />
              </summary>
              <div className="grid gap-4 pb-5 pt-1 sm:grid-cols-2">
                {sections.map((section) => (
                  <div key={section.title} className="rounded-md bg-zinc-100 p-3">
                    <h3 className="text-sm font-bold text-zinc-900">{section.title}</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-relaxed text-zinc-700">
                      {section.items.map((item) => (
                        <li key={item.text}>{item.text}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                {current ? (
                  <Link href="/chat" className="button-primary min-h-11 sm:col-span-2">
                    <Camera size={16} />
                    届いたプリントをTODOにする
                  </Link>
                ) : null}
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
