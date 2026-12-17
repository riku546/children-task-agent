"use client";

import { type FormEvent, useState } from "react";
import { ChoiceGroup } from "@/components/roadmap/ChoiceGroup";
import { toDateInputValue } from "@/lib/date";
import { childPlan, type RoadmapProfile } from "@/lib/roadmap-profile";

type Props = {
  initial: RoadmapProfile;
  onSubmit: (profile: RoadmapProfile) => void;
};

export function RoadmapSetup({ initial, onSubmit }: Props) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const isParent = draft.situation === "parent";

  function update(patch: Partial<RoadmapProfile>) {
    setError("");
    setDraft((current) => ({ ...current, ...patch }));
  }

  function changeCount(childCount: RoadmapProfile["childCount"]) {
    update({
      childCount,
      birthDates: Array.from({ length: childCount }, (_, i) => draft.birthDates[i] ?? "")
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (isParent && childPlan(draft).offsets.length !== draft.childCount) {
      setError("お子さん全員の誕生日を、今日までの日付で入れてください。");
      return;
    }
    onSubmit(draft);
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-7">
      <ChoiceGroup
        legend="いまの状況は？"
        value={draft.situation}
        onChange={(situation) => update({ situation })}
        options={[
          { value: "future", label: "これから" },
          { value: "pregnant", label: "妊娠中" },
          { value: "parent", label: "子どもがいる" }
        ]}
      />
      <ChoiceGroup
        legend={isParent ? "子どもの人数" : "子どもの人数（考えている人数でOK）"}
        value={draft.childCount}
        onChange={changeCount}
        options={[
          { value: 1, label: "1人" },
          { value: 2, label: "2人" },
          { value: 3, label: "3人" }
        ]}
      />
      {isParent ? (
        <div className="space-y-3">
          {draft.birthDates.map((date, index) => (
            <label key={index} className="block text-sm font-semibold text-zinc-800">
              {index + 1}人目の誕生日
              <input
                type="date"
                className="field mt-2 min-h-11"
                value={date}
                max={toDateInputValue(new Date())}
                onChange={(event) =>
                  update({
                    birthDates: draft.birthDates.map((item, i) =>
                      i === index ? event.target.value : item
                    )
                  })
                }
              />
            </label>
          ))}
        </div>
      ) : null}
      <ChoiceGroup
        legend="世帯年収（税込みのおおよそ）"
        value={draft.incomeMan}
        onChange={(incomeMan) => update({ incomeMan })}
        options={[
          { value: 400, label: "400万" },
          { value: 600, label: "600万" },
          { value: 800, label: "800万" },
          { value: 1000, label: "1000万" }
        ]}
      />
      <p className="-mt-5 text-xs leading-relaxed text-zinc-600">
        年収は割合の計算に使います。総額は変わりません。
      </p>
      <ChoiceGroup
        legend="働き方"
        value={draft.dualIncome}
        onChange={(dualIncome) => update({ dualIncome })}
        options={[
          { value: true, label: "共働き" },
          { value: false, label: "働き手は1人" }
        ]}
      />
      {error ? (
        <p role="alert" className="text-sm font-semibold text-rose-700">
          {error}
        </p>
      ) : null}
      <button type="submit" className="button-primary focus-ring min-h-12 w-full text-base">
        費用を見る
      </button>
      <p className="text-xs leading-relaxed text-zinc-600">
        入力した内容はこの端末の中だけに保存され、サーバーには送られません。
      </p>
    </form>
  );
}
