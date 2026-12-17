"use client";

import { ArrowLeft, Check, Copy, ListPlus, MessageSquareHeart } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  computeBurdenRatio,
  getRoadmapStage,
  type PreviewOwner,
  ROADMAP_STAGES
} from "@/lib/roadmap/catalog";
import { type RoadmapAssignee, useRoadmap } from "@/lib/roadmap/context";

const OWNER_OPTIONS: PreviewOwner[] = ["ママ", "ふたり", "パパ"];

function ownerButtonClass(owner: PreviewOwner, active: boolean) {
  if (!active) return "border-stone-200 bg-white text-stone-500 hover:bg-stone-50";
  if (owner === "ママ") return "border-orange-300 bg-orange-100 text-orange-900";
  if (owner === "パパ") return "border-sky-300 bg-sky-100 text-sky-900";
  return "border-emerald-300 bg-emerald-100 text-emerald-900";
}

function toRoadmapAssignee(owner: PreviewOwner): RoadmapAssignee {
  if (owner === "ママ") return "ママ";
  if (owner === "パパ") return "パパ";
  return "未定";
}

export default function RoadmapStagePreviewPage() {
  const params = useParams<{ stageId: string }>();
  const router = useRouter();
  const stage = getRoadmapStage(params.stageId);
  const { profile, previewAssignments, setPreviewOwner, addTasks } = useRoadmap();

  const [discussOpen, setDiscussOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!stage) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center">
        <p className="text-sm text-stone-600">指定された時期が見つかりませんでした。</p>
        <Link
          href="/roadmap"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 underline"
        >
          <ArrowLeft size={14} />
          ロードマップへ戻る
        </Link>
      </div>
    );
  }

  const overrides = previewAssignments[stage.id];
  const { mamaPercent, papaPercent } = computeBurdenRatio(stage, overrides);
  const maxCost = Math.max(...ROADMAP_STAGES.map((s) => s.preview.estimatedCostManYen), 1);

  const shareText = [
    `【${stage.title}の分担予習（${profile.municipality || "わが家"}）】`,
    `負担バランス目安：ママ ${mamaPercent}% / パパ ${papaPercent}%`,
    `費用目安：${stage.preview.costSummary}`,
    "",
    ...stage.preview.burdenItems.map((item) => {
      const owner = overrides?.[item.id] ?? item.defaultOwner;
      return `・${item.label}（担当案：${owner}）`;
    })
  ].join("\n");

  async function handleCopyShareText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleImportAsTodos() {
    if (!stage) return;
    addTasks(
      stage.preview.burdenItems.map((item) => {
        const owner = overrides?.[item.id] ?? item.defaultOwner;
        return {
          stageId: stage.id,
          title: item.label,
          assignee: toRoadmapAssignee(owner),
          notes: "予習の分担シミュレーションから作成"
        };
      })
    );
    router.push(`/roadmap/${stage.id}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/roadmap/${stage.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 transition hover:text-stone-950"
        >
          <ArrowLeft size={15} />
          {stage.title}の詳細へ戻る
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            予習：分担と費用
          </span>
          <span className="text-xs text-stone-500">
            {profile.municipality || "川崎市"}・{profile.isDualIncome ? "共働き" : "片働き・その他"}
          </span>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-950">
          {stage.title}を予習
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          この時期に増える負担と費用を先に見て、夫婦の分担をシミュレーションできます。
        </p>
      </div>

      {/* 夫婦の負担シミュレーション */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-900">夫婦の負担（分担シミュレーション）</h2>
          <span className="text-xs font-semibold text-stone-500">タップで調整</span>
        </div>

        {/* ママ vs パパ 比率バー */}
        <div className="mt-3">
          <div className="flex h-4 w-full overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full bg-orange-600 transition-all duration-300"
              style={{ width: `${mamaPercent}%` }}
            />
            <div
              className="h-full bg-sky-600 transition-all duration-300"
              style={{ width: `${papaPercent}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs font-bold">
            <span className="text-orange-700">ママ {mamaPercent}%</span>
            <span className="text-sky-700">パパ {papaPercent}%</span>
          </div>
        </div>

        {/* タスクごとの担当切替 */}
        <div className="mt-4 divide-y divide-stone-100 rounded-xl border border-stone-200">
          {stage.preview.burdenItems.map((item) => {
            const currentOwner = overrides?.[item.id] ?? item.defaultOwner;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-xs font-medium text-stone-800 sm:text-sm">{item.label}</span>
                <div className="flex shrink-0 items-center gap-1">
                  {OWNER_OPTIONS.map((owner) => (
                    <button
                      key={owner}
                      type="button"
                      onClick={() => setPreviewOwner(stage.id, item.id, owner)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${ownerButtonClass(
                        owner,
                        currentOwner === owner
                      )}`}
                    >
                      {owner}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 費用の山 */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold text-stone-900">費用の山</h2>
          <span className="text-xs font-bold text-emerald-800">{stage.preview.costSummary}</span>
        </div>

        <div className="mt-5 flex h-36 items-end justify-between gap-2.5 px-1">
          {ROADMAP_STAGES.map((s) => {
            const heightPercent = Math.max(
              22,
              Math.round((s.preview.estimatedCostManYen / maxCost) * 100)
            );
            const isCurrent = s.id === stage.id;
            return (
              <Link
                key={s.id}
                href={`/roadmap/${s.id}/preview`}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <span
                  className={`text-[11px] font-bold ${
                    isCurrent ? "text-emerald-900" : "text-stone-400 group-hover:text-stone-700"
                  }`}
                >
                  {s.preview.estimatedCostManYen}万
                </span>
                <div
                  className={`w-full rounded-t-lg transition-all ${
                    isCurrent
                      ? "bg-emerald-700 shadow-sm"
                      : "bg-emerald-200 group-hover:bg-emerald-300"
                  }`}
                  style={{ height: `${heightPercent}%` }}
                />
                <span
                  className={`truncate text-[10px] font-semibold sm:text-xs ${
                    isCurrent ? "text-emerald-950" : "text-stone-500"
                  }`}
                >
                  {s.shortLabel.replace(" 保活", "")}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl bg-emerald-50/60 p-3.5">
          <p className="text-xs font-bold text-emerald-950">{stage.title}の主な費用内訳</p>
          <ul className="mt-2 space-y-1 text-xs text-stone-700">
            {stage.preview.costBreakdown.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-emerald-700" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 分担を話し合う CTA */}
      <section className="space-y-3">
        <button
          type="button"
          onClick={() => setDiscussOpen((prev) => !prev)}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"
        >
          <MessageSquareHeart size={17} />
          分担を話し合う
        </button>

        {discussOpen && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm space-y-3">
            <p className="text-xs font-bold text-stone-900">
              パートナーと共有する話し合いメモ（コピーしてLINE等で送れます）
            </p>
            <pre className="whitespace-pre-wrap rounded-xl bg-stone-50 p-3 font-sans text-xs leading-relaxed text-stone-700">
              {shareText}
            </pre>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyShareText}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 text-xs font-bold text-stone-800 transition hover:bg-stone-50"
              >
                {copied ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
                {copied ? "コピーしました" : "話し合いメモをコピー"}
              </button>
              <button
                type="button"
                onClick={handleImportAsTodos}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-orange-700 px-4 text-xs font-bold text-white transition hover:bg-orange-800"
              >
                <ListPlus size={14} />
                この分担をTODOに追加する
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
