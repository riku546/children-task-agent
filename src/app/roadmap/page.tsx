"use client";

import { ArrowRight, Camera, CheckCircle2, ChevronRight, MapPin, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  getStageRelation,
  type LifeStage,
  ROADMAP_STAGES,
  type RoadmapStageId
} from "@/lib/roadmap/catalog";
import { useRoadmap } from "@/lib/roadmap/context";

const LIFE_STAGE_OPTIONS: { value: LifeStage; label: string }[] = [
  { value: "pre_marriage", label: "結婚前" },
  { value: "pregnant", label: "妊娠中" },
  { value: "has_children", label: "子どもがいる" }
];

/** 費用の試算（/cost）への入口 */
function CostLink() {
  return (
    <Link
      href="/cost"
      className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
    >
      費用と分担を見る
      <ArrowRight size={14} className="shrink-0" />
    </Link>
  );
}

const CHILD_STAGE_OPTIONS: { value: RoadmapStageId; label: string }[] = [
  { value: "age_0", label: "0歳" },
  { value: "age_1_2", label: "1〜2歳 保活" },
  { value: "preschool_prep", label: "入園準備" },
  { value: "elementary_1", label: "小1の壁" }
];

function InitialSetupForm() {
  const { saveInitialSetup } = useRoadmap();
  const [lifeStage, setLifeStage] = useState<LifeStage>("pregnant");
  const [explicitChildStage, setExplicitChildStage] = useState<RoadmapStageId>("age_0");
  const [isDualIncome, setIsDualIncome] = useState<boolean>(true);
  const [municipality, setMunicipality] = useState("川崎市");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    saveInitialSetup({
      lifeStage,
      explicitChildStage: lifeStage === "has_children" ? explicitChildStage : undefined,
      isDualIncome,
      municipality
    });
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-600">
          はじめに
        </span>
        <h1 className="mt-2 text-xl font-bold tracking-tight text-stone-900 sm:text-2xl">
          うちのロードマップを作る
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          家族の状況を3問だけ教えてください。いまの時期とこれから起きることが分かります。
        </p>
        <CostLink />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-stone-900">1. いまの状況は？</p>
          <div className="mt-2.5 space-y-2">
            {LIFE_STAGE_OPTIONS.map((option) => {
              const selected = lifeStage === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setLifeStage(option.value)}
                  aria-pressed={selected}
                  className={`flex min-h-11 w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${
                    selected
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  <span>{option.label}</span>
                  {selected ? <CheckCircle2 size={16} /> : null}
                </button>
              );
            })}
          </div>

          {lifeStage === "has_children" && (
            <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50/60 p-3.5">
              <p className="text-xs font-semibold text-orange-900">
                いま一番近い時期を選んでください
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {CHILD_STAGE_OPTIONS.map((opt) => {
                  const active = explicitChildStage === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setExplicitChildStage(opt.value)}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-orange-700 bg-orange-700 text-white"
                          : "border-orange-200 bg-white text-stone-700 hover:bg-orange-100/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold text-stone-900">2. 共働き？</p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            {[
              { value: true, label: "はい" },
              { value: false, label: "いいえ" }
            ].map((option) => {
              const selected = isDualIncome === option.value;
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => setIsDualIncome(option.value)}
                  aria-pressed={selected}
                  className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="municipality" className="block text-sm font-semibold text-stone-900">
            3. 住んでいる市区町村
          </label>
          <input
            id="municipality"
            type="text"
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
            placeholder="例: 川崎市"
            className="mt-2 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-stone-900"
          />
        </div>

        <button
          type="submit"
          className="flex min-h-12 w-full items-center justify-center rounded-xl bg-stone-900 px-5 text-sm font-bold text-white transition hover:bg-stone-800"
        >
          時期を見る
        </button>
      </form>
    </div>
  );
}

export default function RoadmapHomePage() {
  const { profile, tasks, resetAll } = useRoadmap();

  if (!profile.initialized) {
    return <InitialSetupForm />;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-medium text-stone-700 ring-1 ring-stone-200">
              <MapPin size={12} />
              {profile.municipality}
            </span>
            <span className="rounded-full bg-white px-2.5 py-1 font-medium text-stone-700 ring-1 ring-stone-200">
              {profile.isDualIncome ? "共働き" : "片働き・その他"}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-950">
            うちのロードマップ
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            時期をタップして、お金・手続き・届く書類・分担を確認できます
          </p>
          <CostLink />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/roadmap/scan"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-orange-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-orange-800"
          >
            <Camera size={14} />
            プリントを撮る
          </Link>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-100"
            title="初期設定をやり直す"
          >
            <RotateCcw size={13} />
            設定変更
          </button>
        </div>
      </header>

      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="relative space-y-4">
          <div aria-hidden className="absolute bottom-6 left-[11px] top-6 w-0.5 bg-stone-200" />

          {ROADMAP_STAGES.map((stage) => {
            const relation = getStageRelation(stage.id, profile.currentStageId);
            const stageTasks = tasks.filter((task) => task.stageId === stage.id);
            const doneCount = stageTasks.filter((task) => task.status === "DONE").length;
            const todoCount = stageTasks.filter((task) => task.status === "TODO").length;
            const barWidthPercent = stage.burdenLevel * 20;

            const dotClass =
              relation === "current"
                ? "border-orange-700 bg-orange-700 ring-4 ring-orange-100"
                : relation === "past"
                  ? "border-stone-400 bg-stone-400"
                  : "border-emerald-700 bg-emerald-600";

            const cardClass =
              relation === "current"
                ? "border-orange-700 bg-orange-50/40"
                : relation === "past"
                  ? "border-stone-200 bg-stone-50/70"
                  : "border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/70";

            return (
              <div key={stage.id} className="relative flex items-start gap-4">
                <div
                  className={`relative z-10 mt-4 size-6 shrink-0 rounded-full border-2 ${dotClass}`}
                />

                <Link
                  href={`/roadmap/${stage.id}`}
                  className={`block min-w-0 flex-1 rounded-2xl border p-4 transition ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-stone-900">{stage.title}</span>

                      {relation === "current" && (
                        <span className="rounded-full bg-orange-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          いまここ
                        </span>
                      )}

                      {stage.isPeak && (
                        <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          負担の山
                        </span>
                      )}

                      {relation === "past" && doneCount === 0 && (
                        <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                          通過済み
                        </span>
                      )}
                    </div>

                    <ChevronRight size={18} className="shrink-0 text-stone-400" />
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600">
                    {stage.summary}
                  </p>

                  {/* 負担の大きさバー */}
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/80">
                      <div
                        className={`h-full rounded-full transition-all ${
                          relation === "current"
                            ? "bg-orange-600"
                            : relation === "past"
                              ? "bg-stone-400"
                              : "bg-emerald-600"
                        }`}
                        style={{ width: `${barWidthPercent}%` }}
                      />
                    </div>
                  </div>

                  {(todoCount > 0 || doneCount > 0) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                      {todoCount > 0 && (
                        <span className="rounded-md bg-orange-100 px-2 py-0.5 font-semibold text-orange-900">
                          やること {todoCount}件
                        </span>
                      )}
                      {doneCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                          <CheckCircle2 size={12} />
                          乗り切った記録 {doneCount}件
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-500">
          <span>バー ＝ お金・手続き・負担の大きさ</span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block size-2.5 rounded-full bg-orange-700" />
              いまの時期（回す）
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block size-2.5 rounded-full bg-emerald-600" />
              未来の時期
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
