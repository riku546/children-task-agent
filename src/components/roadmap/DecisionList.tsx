"use client";

import { useState } from "react";
import { ChoiceGroup } from "@/components/roadmap/ChoiceGroup";
import {
  type Decision,
  decisionProgress,
  type RoadmapAnswers,
  visibleDecisions
} from "@/lib/roadmap-decisions";

const whoOptions = [
  { value: "me", label: "自分" },
  { value: "partner", label: "相手" },
  { value: "turns", label: "交代" },
  { value: "undecided", label: "まだ" }
] as const;

const leaveOptions = [
  { value: "me", label: "自分" },
  { value: "partner", label: "相手" },
  { value: "both", label: "2人とも" },
  { value: "undecided", label: "まだ" }
] as const;

const schoolOptions = [
  { value: "public", label: "公立" },
  { value: "private", label: "私立" },
  { value: "undecided", label: "まだ" }
] as const;

type Props = {
  answers: RoadmapAnswers;
  dualIncome: boolean;
  onChange: (answers: RoadmapAnswers) => void;
};

export function DecisionList({ answers, dualIncome, onChange }: Props) {
  const visible = visibleDecisions(dualIncome);
  const progress = decisionProgress(answers, dualIncome);
  const set = (patch: Partial<RoadmapAnswers>) => onChange({ ...answers, ...patch });

  function renderDecision(decision: Decision) {
    switch (decision.id) {
      case "leave":
        return (
          <ChoiceGroup
            legend={decision.text}
            value={answers.leave}
            onChange={(leave) => set({ leave })}
            options={[...leaveOptions]}
          />
        );
      case "school":
        return (
          <ChoiceGroup
            legend={decision.text}
            value={answers.school}
            onChange={(school) => set({ school })}
            options={[...schoolOptions]}
          />
        );
      case "saving":
        return (
          <SavingChoice
            legend={decision.text}
            value={answers.saving}
            onChange={(saving) => set({ saving })}
          />
        );
      default: {
        const id = decision.id;
        return (
          <ChoiceGroup
            legend={decision.text}
            value={answers[id]}
            onChange={(value) => set({ [id]: value } as Partial<RoadmapAnswers>)}
            options={[...whoOptions]}
          />
        );
      }
    }
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-bold text-zinc-900">2人で決めること</h3>
        <p className="text-sm font-bold text-emerald-700" aria-live="polite">
          {progress.decided}/{progress.total} 決まりました
        </p>
      </div>
      <div className="mt-3 space-y-5">
        {visible
          .filter((decision) => decision.group === "family")
          .map((decision) => (
            <div key={decision.id}>{renderDecision(decision)}</div>
          ))}
      </div>
      <h4 className="mt-7 text-sm font-bold text-zinc-900">プリントの分担</h4>
      <div className="mt-3 space-y-5">
        {visible
          .filter((decision) => decision.group === "prints")
          .map((decision) => (
            <div key={decision.id}>{renderDecision(decision)}</div>
          ))}
      </div>
    </div>
  );
}

const MIN_SAVING = 1_000;
const MAX_SAVING = 10_000_000;

/** 入力した貯金額が使えない理由。空欄や使える金額なら "" */
function savingError(input: string) {
  if (input.trim() === "") return "";
  const amount = Number(input);
  if (!Number.isInteger(amount)) return "円単位の整数で入力してください";
  if (amount < MIN_SAVING) return "1,000円以上で入力してください";
  if (amount > MAX_SAVING) return "1,000万円以下で入力してください";
  return "";
}

function toAmount(input: string) {
  return input.trim() !== "" && savingError(input) === "" ? Number(input) : null;
}

function SavingChoice({
  legend,
  value,
  onChange
}: {
  legend: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  const [entering, setEntering] = useState(value !== null);
  const [text, setText] = useState(value === null ? "" : String(value));
  const error = entering ? savingError(text) : "";

  return (
    <div>
      <ChoiceGroup
        legend={legend}
        value={entering ? "amount" : "undecided"}
        onChange={(mode) => {
          setEntering(mode === "amount");
          onChange(mode === "amount" ? toAmount(text) : null);
        }}
        options={[
          { value: "amount", label: "金額を入力" },
          { value: "undecided", label: "まだ" }
        ]}
      />
      {entering ? (
        <>
          <label className="mt-2 flex items-center gap-2 text-sm text-zinc-800">
            月
            <input
              type="number"
              inputMode="numeric"
              min={MIN_SAVING}
              max={MAX_SAVING}
              step={1_000}
              placeholder="20000"
              className="field min-h-11 max-w-40"
              value={text}
              aria-invalid={error !== ""}
              aria-describedby={error ? "saving-error" : undefined}
              onChange={(event) => {
                setText(event.target.value);
                onChange(toAmount(event.target.value));
              }}
            />
            円
          </label>
          {error ? (
            <p
              id="saving-error"
              role="alert"
              className="mt-1.5 text-sm font-semibold text-rose-700"
            >
              {error}
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
