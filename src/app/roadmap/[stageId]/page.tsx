"use client";

import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Coins,
  FileText,
  Users
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getRoadmapStage, getStageRelation, type PillarKey } from "@/lib/roadmap/catalog";
import { type RoadmapAssignee, useRoadmap } from "@/lib/roadmap/context";

const PILLAR_ICONS: Record<PillarKey, typeof Coins> = {
  money: Coins,
  procedures: ClipboardList,
  documents: FileText,
  sharing: Users
};

const ASSIGNEE_OPTIONS: RoadmapAssignee[] = ["パパ", "ママ", "未定"];

function assigneeBadgeClass(assignee: RoadmapAssignee) {
  if (assignee === "パパ") return "bg-sky-100 text-sky-900 border-sky-200";
  if (assignee === "ママ") return "bg-orange-100 text-orange-900 border-orange-200";
  return "bg-stone-100 text-stone-700 border-stone-200";
}

export default function RoadmapStageDetailPage() {
  const params = useParams<{ stageId: string }>();
  const stage = getRoadmapStage(params.stageId);
  const { profile, tasks, setCurrentStageId, toggleTaskStatus, updateTaskAssignee } = useRoadmap();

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

  const relation = getStageRelation(stage.id, profile.currentStageId);
  const stageTasks = tasks.filter((task) => task.stageId === stage.id);
  const todoTasks = stageTasks.filter((task) => task.status === "TODO");
  const doneTasks = stageTasks.filter((task) => task.status === "DONE");

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/roadmap"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 transition hover:text-stone-950"
        >
          <ArrowLeft size={15} />
          うちのロードマップ
        </Link>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-stone-950">{stage.title}</h1>
              {relation === "current" ? (
                <span className="rounded-full bg-orange-700 px-2.5 py-0.5 text-xs font-bold text-white">
                  いまここ
                </span>
              ) : relation === "past" ? (
                <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                  通過済み
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  これから
                </span>
              )}
              {stage.isPeak && (
                <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-bold text-white">
                  負担の山
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-stone-600">
              この時期に起きること（{profile.municipality || "全国共通"}）
            </p>
          </div>

          {relation !== "current" && (
            <button
              type="button"
              onClick={() => setCurrentStageId(stage.id)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              ここを「いまここ」にする
            </button>
          )}
        </div>
      </div>

      {/* 4つの切り口（2x2カード） */}
      <section className="grid gap-3 sm:grid-cols-2">
        {stage.pillars.map((pillar) => {
          const Icon = PILLAR_ICONS[pillar.key];
          return (
            <div
              key={pillar.key}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-stone-500">
                <Icon size={15} className="text-stone-700" />
                <span>{pillar.label}</span>
              </div>
              <h2 className="mt-1.5 text-sm font-bold text-stone-900">{pillar.headline}</h2>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-stone-600">
                {pillar.items.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-stone-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {/* 予習する / プリントを撮る CTA */}
      <section className="space-y-2.5">
        <Link
          href={`/roadmap/${stage.id}/preview`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"
        >
          <BookOpen size={16} />
          予習する
        </Link>
        <Link
          href={`/roadmap/scan?stage=${stage.id}`}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-800"
        >
          <Camera size={16} />
          プリントを撮る
        </Link>
      </section>

      {/* この時期のTODOと完了記録（答え合わせ） */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-stone-900">やること・記録（答え合わせ）</h2>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            #{stage.title}
          </span>
        </div>

        {stageTasks.length === 0 ? (
          <p className="mt-4 py-6 text-center text-sm text-stone-500">
            まだこの時期のTODOはありません。「プリントを撮る」から追加できます。
          </p>
        ) : (
          <div className="mt-4 space-y-5">
            {todoTasks.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-stone-500">
                  やること（{todoTasks.length}件）
                </p>
                <div className="divide-y divide-stone-100 rounded-xl border border-stone-200">
                  {todoTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task.id)}
                          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded border border-stone-300 bg-white text-transparent transition hover:border-stone-500"
                          title="完了にする"
                        >
                          <Check size={13} />
                        </button>
                        <div>
                          <p className="text-sm font-medium text-stone-900">{task.title}</p>
                          {task.dueDate && (
                            <p className="text-xs text-stone-500">期限: {task.dueDate}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pl-8 sm:pl-0">
                        {ASSIGNEE_OPTIONS.map((name) => {
                          const active = task.assignee === name;
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() => updateTaskAssignee(task.id, name)}
                              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${
                                active
                                  ? assigneeBadgeClass(name)
                                  : "border-transparent bg-stone-50 text-stone-400 hover:text-stone-700"
                              }`}
                            >
                              {name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {doneTasks.length > 0 && (
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 size={14} />
                  乗り切った記録（{doneTasks.length}件）
                </p>
                <div className="divide-y divide-stone-100 rounded-xl border border-emerald-100 bg-emerald-50/30">
                  {doneTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 p-3 opacity-80"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task.id)}
                          className="grid size-5 shrink-0 place-items-center rounded border border-emerald-700 bg-emerald-700 text-white"
                          title="未完了に戻す"
                        >
                          <Check size={13} />
                        </button>
                        <span className="text-sm text-stone-700 line-through">{task.title}</span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${assigneeBadgeClass(task.assignee)}`}
                      >
                        {task.assignee}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
