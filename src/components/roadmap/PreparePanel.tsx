"use client";

import { useEffect, useState } from "react";
import { DecisionList } from "@/components/roadmap/DecisionList";
import { FamilyNextStep } from "@/components/roadmap/FamilyNextStep";
import { formatManYen, formatThousandYen, type PeakPlan } from "@/lib/roadmap-cost";
import {
  decisionProgress,
  isDecided,
  type RoadmapAnswers,
  visibleDecisions
} from "@/lib/roadmap-decisions";

type Props = {
  isParent: boolean;
  plan: PeakPlan;
  monthlyAverage: number;
  peakTotal: number;
  allowance: number;
  /** 共有リンクから開いたときは null。年収を使う表示を出さない */
  incomeMan: number | null;
  dualIncome: boolean;
  answers: RoadmapAnswers;
  onAnswersChange: (answers: RoadmapAnswers) => void;
  /** 共有リンクから開いたときだけ渡す。答えをこの端末に保存する */
  sharedSave?: { hasOwnAnswers: boolean; onSave: () => void };
  shareText: string;
  /** 押した時点の条件と答えで共有リンクを作る */
  shareUrl: () => string;
};

function peakHeadline(isParent: boolean, years: number) {
  if (years === 0) return isParent ? "今年が費用の山です" : "費用の山は、1人目が生まれた年です";
  return isParent ? `費用の山まで、あと${years}年` : `費用の山は、1人目が生まれてから${years}年後`;
}

export function PreparePanel(props: Props) {
  const [message, setMessage] = useState("");
  const [saveState, setSaveState] = useState<"idle" | "confirm" | "saved">("idle");
  const { plan, sharedSave } = props;

  // 答えを変えたら、「保存しました」や確認は出し直す
  useEffect(() => {
    void props.answers;
    setSaveState("idle");
  }, [props.answers]);

  function save(confirmed: boolean) {
    if (!sharedSave) return;
    if (sharedSave.hasOwnAnswers && !confirmed) {
      setSaveState("confirm");
      return;
    }
    sharedSave.onSave();
    setSaveState("saved");
  }

  async function share() {
    const progress = decisionProgress(props.answers, props.dualIncome);
    const open = visibleDecisions(props.dualIncome).filter(
      (decision) => !isDecided(props.answers, decision.id)
    );
    const text = [
      props.shareText,
      `2人で決めること：${progress.decided}/${progress.total} 決まりました。`,
      ...(open.length > 0
        ? ["", "まだ決めていないこと", ...open.map((decision) => `・${decision.text}`)]
        : []),
      "",
      "リンクを開くと、条件と答えがそのまま見られます。"
    ].join("\n");
    const url = props.shareUrl();
    try {
      if (navigator.share) {
        await navigator.share({ title: "費用と分担", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setMessage("コピーしました。LINEなどに貼り付けて送れます。");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("共有できませんでした。もう一度試してください。");
    }
  }

  const peakShare =
    props.incomeMan === null
      ? null
      : Math.round((props.peakTotal / (props.incomeMan * 10_000)) * 100);

  return (
    <div className="mt-3 space-y-5">
      <div className="rounded-md bg-emerald-50 px-3 py-3">
        <p className="text-lg font-bold text-zinc-950">
          {peakHeadline(props.isParent, plan.yearsToPeak)}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-zinc-800">
          山の1年だけで、平均より
          <span className="font-bold text-zinc-950">約{formatManYen(plan.peakExtra)}</span>
          多くかかります。
          {plan.monthly ? (
            <>
              この1年分なら、
              <span className="font-bold text-zinc-950">
                月 約{formatThousandYen(plan.monthly)}
              </span>
              ずつが目安です。
            </>
          ) : null}
        </p>
        {plan.aboveAverageYears > 1 ? (
          <p className="mt-1 text-sm leading-relaxed text-zinc-800">
            平均より多くかかる年は全部で{plan.aboveAverageYears}年あり、合計は約
            {formatManYen(plan.aboveAverageTotal)}です。
          </p>
        ) : null}
        {plan.monthly ? (
          <p className="mt-1 text-xs leading-relaxed text-zinc-600">
            月の目安は（山の年の費用 − この期間の1年あたりの平均）÷
            山までの月数で、千円単位に丸めています。
          </p>
        ) : null}
      </div>
      <dl className="divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-zinc-700">ならすと</dt>
          <dd className="text-lg font-bold text-zinc-950">
            月 約{formatManYen(props.monthlyAverage)}
          </dd>
        </div>
        {peakShare === null ? null : (
          <div className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-zinc-700">山の年は、いまの世帯年収の</dt>
            <dd className="text-lg font-bold text-zinc-950">約{peakShare}%</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-zinc-700">もらえる児童手当（合計の目安）</dt>
          <dd className="text-lg font-bold text-emerald-700">約{formatManYen(props.allowance)}</dd>
        </div>
      </dl>
      <p className="text-sm leading-relaxed text-zinc-600">
        ほかにも、保育料のきょうだい割引や医療費の助成、高校の授業料支援などがあります。内容は自治体や年度で変わるので、住んでいる市区町村のページで確認してください。
      </p>
      <DecisionList
        answers={props.answers}
        dualIncome={props.dualIncome}
        onChange={props.onAnswersChange}
      />
      {sharedSave ? (
        <div className="space-y-2">
          {saveState === "confirm" ? (
            <div
              role="alertdialog"
              aria-labelledby="overwrite-answers"
              className="rounded-md border border-zinc-300 p-3"
            >
              <p id="overwrite-answers" className="text-sm leading-relaxed text-zinc-800">
                この端末には、すでに自分の答えが保存されています。届いた答えで上書きしますか？
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => save(true)}
                  className="button-primary min-h-11 flex-1"
                >
                  上書きして保存
                </button>
                <button
                  type="button"
                  onClick={() => setSaveState("idle")}
                  className="button-secondary min-h-11 flex-1 border border-zinc-300"
                >
                  やめる
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => save(false)}
              className="button-secondary min-h-12 w-full border border-zinc-300 text-base"
            >
              この答えを保存する
            </button>
          )}
          <p role="status" className="text-sm font-semibold text-emerald-700">
            {saveState === "saved" ? "保存しました" : ""}
          </p>
        </div>
      ) : null}
      <button type="button" onClick={share} className="button-primary min-h-12 w-full text-base">
        {sharedSave ? "答えを相手に返す" : "相手に送って話す"}
      </button>
      <p className="text-xs leading-relaxed text-zinc-600">
        リンクには年収と誕生日は入りません。条件と答えはリンクの中だけに入り、サーバーには送られません。
      </p>
      <p role="status" className="text-sm text-zinc-700">
        {message}
      </p>
      {decisionProgress(props.answers, props.dualIncome).decided > 0 ? <FamilyNextStep /> : null}
    </div>
  );
}
