"use client";

import { ArrowLeft, Camera, Check, ImagePlus, Loader2, LogIn, Sparkles, Tag } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type ChangeEvent, Suspense, useEffect, useRef, useState } from "react";
import { getCachedData } from "@/lib/client-cache";
import { imageFileSizeError } from "@/lib/image-size";
import {
  getRoadmapStage,
  isRoadmapStageId,
  ROADMAP_STAGES,
  type RoadmapStageId
} from "@/lib/roadmap/catalog";
import { type RoadmapAssignee, useRoadmap } from "@/lib/roadmap/context";

type DraftTodo = {
  tempId: string;
  selected: boolean;
  title: string;
  dueDate: string | null;
  assignee: RoadmapAssignee;
  notes: string;
  done: boolean;
};

const SAMPLE_DOCUMENTS: { label: string; text: string }[] = [
  {
    label: "入学説明会（小1の壁）",
    text: "新1年生 入学説明会のお知らせ\n日時：2月5日 10:00〜\n持ち物：上履き、筆記用具\n※学童保育の申込締切は2月10日です。算数セットなど学用品への名前シール貼りをお願いします。"
  },
  {
    label: "入園説明会（入園準備）",
    text: "入園説明会のご案内\n3月1日までに健康診断結果と家庭調査票を提出してください。\n持ち物：お昼寝布団、着替え一式、お名前シールの貼付をお願いします。"
  },
  {
    label: "予防接種（0歳）",
    text: "生後2か月 予防接種のお知らせ\n今月中に小児科で定期予防接種の予約をしてください。予診票と母子手帳を持参してください。"
  }
];

function mapSuggestedAssignee(suggestion: string): RoadmapAssignee {
  if (/パパ|父/.test(suggestion)) return "パパ";
  if (/ママ|母/.test(suggestion)) return "ママ";
  return "未定";
}

function assigneePillStyle(assignee: RoadmapAssignee, active: boolean) {
  if (!active) return "border-stone-200 bg-white text-stone-500 hover:bg-stone-50";
  if (assignee === "パパ") return "border-sky-300 bg-sky-100 text-sky-900";
  if (assignee === "ママ") return "border-orange-300 bg-orange-100 text-orange-900";
  return "border-stone-400 bg-stone-200 text-stone-800";
}

function ScanContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStageParam = searchParams.get("stage");
  const hintStageId = isRoadmapStageId(initialStageParam) ? initialStageParam : undefined;

  const { profile, addTasks } = useRoadmap();
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<"capture" | "review">("capture");
  const [textInput, setTextInput] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [summary, setSummary] = useState("");
  const [stageId, setStageId] = useState<RoadmapStageId>(
    hintStageId || profile.currentStageId || "elementary_1"
  );
  const [drafts, setDrafts] = useState<DraftTodo[]>([]);
  /** 読み取りはAIを呼ぶため、ログインした人だけが使える */
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    if (getCachedData<{ user: unknown }>("/api/me")?.user) {
      setLoggedIn(true);
      return;
    }
    let active = true;
    fetch("/api/me")
      .then((response) => {
        if (active) setLoggedIn(response.ok);
      })
      .catch(() => {
        // 確かめられないときは、読み取りを試したときの応答で判断する
      });
    return () => {
      active = false;
    };
  }, []);

  const loginHref = `/login?next=${encodeURIComponent(
    `/roadmap/scan${hintStageId ? `?stage=${hintStageId}` : ""}`
  )}`;
  const needsLogin = loggedIn === false;

  async function runExtraction(payload: { text?: string; imageUrl?: string }) {
    setExtracting(true);
    setError(null);
    try {
      const response = await fetch("/api/roadmap/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: payload.text || "",
          imageUrl: payload.imageUrl,
          hintStageId,
          municipality: profile.municipality
        })
      });
      if (response.status === 401) {
        setLoggedIn(false);
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "読み取りに失敗しました");
        return;
      }

      const inferred: RoadmapStageId = isRoadmapStageId(data.inferredStageId)
        ? data.inferredStageId
        : hintStageId || profile.currentStageId;

      setStageId(inferred);
      setSummary(data.summary || "");
      setDrafts(
        (data.tasks || []).map(
          (
            task: {
              title: string;
              dueDate: string | null;
              assigneeSuggestion?: string;
              notes?: string;
            },
            idx: number
          ) => ({
            tempId: `draft_${idx}_${Date.now()}`,
            selected: true,
            title: task.title,
            dueDate: task.dueDate ?? null,
            assignee: mapSuggestedAssignee(task.assigneeSuggestion || ""),
            notes: task.notes || "",
            done: false
          })
        )
      );
      setStep("review");
    } catch {
      setError("通信中にエラーが発生しました。もう一度お試しください。");
    } finally {
      setExtracting(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const sizeErr = imageFileSizeError(file.size);
    if (sizeErr) {
      setError(sizeErr);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setPreviewUrl(dataUrl);
      runExtraction({ imageUrl: dataUrl, text: textInput });
    };
    reader.readAsDataURL(file);
  }

  function handleSaveToRoadmap() {
    const chosen = drafts.filter((d) => d.selected && d.title.trim());
    if (chosen.length === 0) return;
    addTasks(
      chosen.map((item) => ({
        stageId,
        title: item.title,
        dueDate: item.dueDate,
        assignee: item.assignee,
        status: item.done ? "DONE" : "TODO",
        notes: item.notes
      }))
    );
    router.push(`/roadmap/${stageId}`);
  }

  const activeStage = getRoadmapStage(stageId);

  if (step === "review") {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setStep("capture")}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-stone-950"
        >
          <ArrowLeft size={15} />
          撮り直す
        </button>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold text-stone-950">やること</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              <Tag size={12} />#{activeStage?.title} に自動でひもづけ
            </span>
          </div>

          {summary && <p className="mt-2 text-xs text-stone-600">{summary}</p>}

          {/* ひもづけ先の時期を手動変更したい場合 */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-stone-500">時期を変更:</span>
            {ROADMAP_STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStageId(s.id)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  stageId === s.id
                    ? "bg-stone-900 text-white"
                    : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                }`}
              >
                {s.shortLabel}
              </button>
            ))}
          </div>

          <div className="mt-4 divide-y divide-stone-100 rounded-xl border border-stone-200">
            {drafts.map((item) => (
              <div key={item.tempId} className="space-y-2 p-3">
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === item.tempId ? { ...d, selected: !d.selected } : d
                        )
                      )
                    }
                    className={`mt-1 grid size-5 shrink-0 place-items-center rounded border transition ${
                      item.selected
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-stone-300 bg-white text-transparent"
                    }`}
                  >
                    <Check size={13} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((d) =>
                            d.tempId === item.tempId ? { ...d, title: e.target.value } : d
                          )
                        )
                      }
                      className="w-full rounded-lg border border-transparent px-1.5 py-0.5 text-sm font-semibold text-stone-900 focus:border-stone-300 focus:outline-none"
                    />
                    {item.dueDate && (
                      <p className="px-1.5 text-xs text-stone-500">期限: {item.dueDate}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pl-7">
                  <div className="flex items-center gap-1">
                    {(["パパ", "ママ", "未定"] as RoadmapAssignee[]).map((assignee) => (
                      <button
                        key={assignee}
                        type="button"
                        onClick={() =>
                          setDrafts((prev) =>
                            prev.map((d) => (d.tempId === item.tempId ? { ...d, assignee } : d))
                          )
                        }
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition ${assigneePillStyle(
                          assignee,
                          item.assignee === assignee
                        )}`}
                      >
                        {assignee}
                      </button>
                    ))}
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs text-stone-500">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={(e) =>
                        setDrafts((prev) =>
                          prev.map((d) =>
                            d.tempId === item.tempId ? { ...d, done: e.target.checked } : d
                          )
                        )
                      }
                      className="rounded border-stone-300"
                    />
                    完了済みにする
                  </label>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSaveToRoadmap}
            disabled={drafts.every((d) => !d.selected)}
            className="mt-5 flex min-h-12 w-full items-center justify-center rounded-xl bg-orange-700 px-5 text-sm font-bold text-white transition hover:bg-orange-800 disabled:opacity-40"
          >
            家族に共有してロードマップへ登録
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href={hintStageId ? `/roadmap/${hintStageId}` : "/roadmap"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-stone-950"
      >
        <ArrowLeft size={15} />
        戻る
      </Link>

      {/* ④b プリント撮影 UI */}
      <div className="rounded-2xl bg-stone-900 p-5 text-white shadow-md sm:p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">プリントを撮影</h1>
          {hintStageId && (
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-stone-100">
              #{getRoadmapStage(hintStageId)?.title}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-stone-300">
          届いたプリントを撮るだけ。AIが日付・持ち物・該当する時期を拾います。
        </p>

        <div className="mt-4 flex min-h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-600 bg-stone-800/70 p-4 text-center">
          {extracting ? (
            <div className="flex flex-col items-center gap-2 py-6">
              <Loader2 size={28} className="animate-spin text-orange-400" />
              <p className="text-sm font-semibold text-stone-200">AIがプリントを読み取り中...</p>
            </div>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt="選択したプリント"
              className="max-h-56 rounded-lg object-contain"
            />
          ) : (
            <div className="space-y-2 py-4">
              <Camera size={32} className="mx-auto text-stone-400" />
              <p className="text-xs text-stone-300">
                下のカメラボタンで撮影、または画像を選択してください
              </p>
            </div>
          )}
        </div>

        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {needsLogin ? (
          <div className="mt-4 rounded-xl bg-white p-4 text-center text-stone-900">
            <p className="text-sm font-bold">読み取りにはログインが必要です</p>
            <p className="mt-1 text-xs text-stone-600">
              プリントの読み取りはAIを使うため、ログインした方だけが使えます。
            </p>
            <Link
              href={loginHref}
              className="mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-5 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              <LogIn size={15} />
              ログインする
            </Link>
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={extracting || needsLogin}
            onClick={() => fileRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-stone-600 bg-stone-800 px-4 text-xs font-semibold text-stone-200 transition hover:bg-stone-700 disabled:opacity-40"
          >
            <ImagePlus size={15} />
            画像を選ぶ
          </button>

          <button
            type="button"
            disabled={extracting || needsLogin}
            onClick={() => cameraRef.current?.click()}
            aria-label="プリントを撮影する"
            className="grid size-14 place-items-center rounded-full border-4 border-white/30 bg-orange-600 text-white shadow-lg transition hover:bg-orange-500 disabled:opacity-40"
          >
            <Camera size={22} />
          </button>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-rose-950/70 px-3 py-2 text-xs font-medium text-rose-200">
            {error}
          </p>
        )}
      </div>

      {/* テキスト入力・サンプル試用 */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <p className="text-xs font-bold text-stone-700">お便り文面の貼り付け / サンプルで試す</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              disabled={extracting || needsLogin}
              onClick={() => {
                setTextInput(sample.text);
                runExtraction({ text: sample.text });
              }}
              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
            >
              <Sparkles size={11} className="text-orange-700" />
              {sample.label}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="お便りの文章を貼り付けて抽出することもできます"
          className="mt-3 w-full rounded-xl border border-stone-200 p-3 text-sm text-stone-900 outline-none focus:border-stone-900"
        />
        <button
          type="button"
          disabled={extracting || needsLogin || !textInput.trim()}
          onClick={() => runExtraction({ text: textInput })}
          className="mt-2 flex min-h-10 w-full items-center justify-center rounded-xl bg-stone-900 px-4 text-xs font-bold text-white transition hover:bg-stone-800 disabled:opacity-40"
        >
          文章からTODOを抽出する
        </button>
      </div>
    </div>
  );
}

export default function RoadmapScanPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          読み込み中...
        </div>
      }
    >
      <ScanContent />
    </Suspense>
  );
}
