"use client";

import { useState } from "react";
import { formatManYen } from "@/lib/roadmap-cost";
import { talkTopics } from "@/lib/roadmap-stages";

type Props = {
  monthlyAverage: number;
  peakTotal: number;
  allowance: number;
  incomeMan: number;
  dualIncome: boolean;
  shareText: string;
};

export function PreparePanel(props: Props) {
  const [message, setMessage] = useState("");
  const peakShare = Math.round((props.peakTotal / (props.incomeMan * 10_000)) * 100);
  const topics = talkTopics.filter((topic) => props.dualIncome || !topic.dualIncomeOnly);

  async function share() {
    const text = [
      props.shareText,
      "",
      "話したいこと",
      ...topics.map((topic) => `・${topic.text}`)
    ].join("\n");
    const url = `${window.location.origin}/roadmap`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "子育てロードマップ", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setMessage("コピーしました。LINEなどに貼り付けて送れます。");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("共有できませんでした。もう一度試してください。");
    }
  }

  return (
    <div className="mt-3 space-y-5">
      <dl className="divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-zinc-700">ならすと</dt>
          <dd className="text-lg font-bold text-zinc-950">
            月 約{formatManYen(props.monthlyAverage)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-zinc-700">山の年は、いまの世帯年収の</dt>
          <dd className="text-lg font-bold text-zinc-950">約{peakShare}%</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="text-zinc-700">もらえる児童手当（合計の目安）</dt>
          <dd className="text-lg font-bold text-emerald-700">約{formatManYen(props.allowance)}</dd>
        </div>
      </dl>
      <p className="text-sm leading-relaxed text-zinc-600">
        ほかにも、保育料のきょうだい割引や医療費の助成、高校の授業料支援などがあります。内容は自治体や年度で変わるので、住んでいる市区町村のページで確認してください。
      </p>
      <div>
        <h3 className="text-sm font-bold text-zinc-900">2人で決めること</h3>
        <ul className="mt-1 divide-y divide-zinc-200">
          {topics.map((topic) => (
            <li key={topic.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-zinc-800">
                <input type="checkbox" className="peer size-4 accent-emerald-700" />
                <span className="peer-checked:text-zinc-500 peer-checked:line-through">
                  {topic.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" onClick={share} className="button-primary min-h-12 w-full text-base">
        相手に送って話す
      </button>
      <p role="status" className="text-sm text-zinc-700">
        {message}
      </p>
    </div>
  );
}
