"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { PageShell } from "@/components/PageShell";
import { ChoiceGroup } from "@/components/roadmap/ChoiceGroup";
import { CostChart } from "@/components/roadmap/CostChart";
import { PreparePanel } from "@/components/roadmap/PreparePanel";
import { RoadmapSetup } from "@/components/roadmap/RoadmapSetup";
import { StageList } from "@/components/roadmap/StageList";
import {
  buildTimeline,
  childAllowanceTotal,
  formatManYen,
  peakPlan,
  peakYear,
  type SchoolChoice,
  type SchoolKind,
  type SchoolLevel,
  schoolLevelAt,
  sumTotal
} from "@/lib/roadmap-cost";
import {
  decisions,
  defaultAnswers,
  isDecided,
  parseAnswers,
  ROADMAP_ANSWERS_STORAGE_KEY,
  type RoadmapAnswers
} from "@/lib/roadmap-decisions";
import {
  defaultProfile,
  parseProfile,
  ROADMAP_STORAGE_KEY,
  type RoadmapProfile,
  type RoadmapScenario,
  scenarioFromProfile
} from "@/lib/roadmap-profile";
import {
  decodeShare,
  encodeShare,
  SHARE_HASH_PREFIX,
  type SharedRoadmap
} from "@/lib/roadmap-share";
import { stageAt } from "@/lib/roadmap-stages";

const schoolLevels: { level: SchoolLevel; label: string }[] = [
  { level: "elementary", label: "小学校" },
  { level: "junior", label: "中学校" },
  { level: "high", label: "高校" }
];
const schoolKinds: { value: SchoolKind; label: string }[] = [
  { value: "public", label: "公立" },
  { value: "private", label: "私立" }
];

type View = "loading" | "setup" | "result" | "shared";

function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 保存できなくても、この画面の表示は続ける
  }
}

function clearShareHash() {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

export default function RoadmapPage() {
  const [profile, setProfile] = useState(defaultProfile);
  const [answers, setAnswers] = useState(defaultAnswers);
  const [shared, setShared] = useState<SharedRoadmap | null>(null);
  const [view, setView] = useState<View>("loading");
  /** 読み込み直すたびに進める。結果画面を作り直し、入力途中の値を前の画面から持ち越さない */
  const [loadId, setLoadId] = useState(0);

  /** 共有リンクなら相手の内容を、そうでなければこの端末に保存した内容を出す */
  const load = useCallback(() => {
    let saved: RoadmapProfile | null = null;
    let savedAnswers = defaultAnswers;
    try {
      saved = parseProfile(window.localStorage.getItem(ROADMAP_STORAGE_KEY));
      savedAnswers = parseAnswers(window.localStorage.getItem(ROADMAP_ANSWERS_STORAGE_KEY));
    } catch {
      // 保存が使えない端末でも、入力からはじめれば使える
    }
    if (saved) setProfile(saved);
    setAnswers(savedAnswers);
    setLoadId((id) => id + 1);

    const hash = window.location.hash;
    if (hash.startsWith(SHARE_HASH_PREFIX)) {
      const received = decodeShare(hash);
      setShared(received);
      if (received) {
        setView("shared");
        return;
      }
      // 壊れたリンクは使わず、通常の入力画面にする
      clearShareHash();
      setView("setup");
      return;
    }
    setShared(null);
    setView(saved ? "result" : "setup");
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [load]);

  const ownScenario = useMemo(() => scenarioFromProfile(profile), [profile]);

  function saveProfile(next: RoadmapProfile) {
    setProfile(next);
    writeStorage(ROADMAP_STORAGE_KEY, next);
  }

  function saveAnswers(next: RoadmapAnswers) {
    setAnswers(next);
    writeStorage(ROADMAP_ANSWERS_STORAGE_KEY, next);
  }

  if (view === "shared" && shared) {
    // 相手から届いた内容は、「この答えを保存する」を押したときだけ答えを保存する。条件は保存しない
    return (
      <RoadmapResult
        key={`shared-${loadId}`}
        scenario={shared.scenario}
        answers={shared.answers}
        onScenarioChange={(patch) =>
          setShared({ ...shared, scenario: applyPatch(shared.scenario, patch) })
        }
        onAnswersChange={(next) => setShared({ ...shared, answers: next })}
        sharedSave={{
          hasOwnAnswers: decisions.some((decision) => isDecided(answers, decision.id)),
          onSave: () => saveAnswers(shared.answers)
        }}
        notice={
          <p className="mt-6 rounded-md bg-zinc-100 px-3 py-2.5 text-sm leading-relaxed text-zinc-700">
            相手から届いたロードマップです。年収を使う表示は出していません。答えは「この答えを保存する」を押したときだけ、この端末に保存されます。人数や年収などの条件は保存されません。
          </p>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              clearShareHash();
              load();
              window.scrollTo({ top: 0 });
            }}
            className="button-secondary border border-zinc-300"
          >
            自分の条件で見る
          </button>
        }
      />
    );
  }

  if (view !== "result") {
    return (
      <PageShell width="narrow">
        <PageHeader
          title="費用と分担"
          description="いつ、何が、いくらかかるのか。生まれてから高校卒業までを先に見て、2人で分担を決めておきましょう。"
        />
        {view === "setup" ? (
          <RoadmapSetup
            initial={profile}
            onSubmit={(next) => {
              saveProfile(next);
              setView("result");
              window.scrollTo({ top: 0 });
            }}
          />
        ) : null}
      </PageShell>
    );
  }

  return (
    <RoadmapResult
      key={`own-${loadId}`}
      scenario={ownScenario}
      answers={answers}
      onScenarioChange={(patch) => saveProfile({ ...profile, ...patch })}
      onAnswersChange={saveAnswers}
      actions={
        <button
          type="button"
          onClick={() => setView("setup")}
          className="button-secondary border border-zinc-300"
        >
          条件を変える
        </button>
      }
    />
  );
}

type ScenarioPatch = { schools?: SchoolChoice; ageGap?: number };

/** 共有リンクから開いた画面で、学校や年の差を変えたときの条件 */
function applyPatch(scenario: RoadmapScenario, patch: ScenarioPatch): RoadmapScenario {
  const next = { ...scenario, ...patch };
  const { ageGap } = patch;
  if (ageGap !== undefined && scenario.situation !== "parent") {
    next.offsets = scenario.offsets.map((_, i) => i * ageGap);
  }
  return next;
}

type ResultProps = {
  scenario: RoadmapScenario;
  answers: RoadmapAnswers;
  onScenarioChange: (patch: ScenarioPatch) => void;
  onAnswersChange: (answers: RoadmapAnswers) => void;
  actions: React.ReactNode;
  notice?: React.ReactNode;
  /** 共有リンクから開いたときだけ渡す */
  sharedSave?: { hasOwnAnswers: boolean; onSave: () => void };
};

function RoadmapResult({
  scenario,
  answers,
  onScenarioChange,
  onAnswersChange,
  actions,
  notice,
  sharedSave
}: ResultProps) {
  const isParent = scenario.situation === "parent";
  const { offsets, nowYear } = scenario;
  const timeline = useMemo(
    () => buildTimeline(offsets, scenario.schools),
    [offsets, scenario.schools]
  );
  // 子どもがいる家庭には、過ぎた年を除いた「これからの分」を見せる
  const upcoming = timeline.filter((item) => item.year >= (nowYear ?? 0));
  const peak = peakYear(upcoming);
  // 全員が卒業した学校の切り替えは出さない
  const visibleLevels = schoolLevels.filter(({ level }) =>
    upcoming.some((item) =>
      item.childIndexes.some((index) => index !== null && schoolLevelAt(index) === level)
    )
  );

  const currentStages: Record<string, string> = {};
  if (nowYear !== null) {
    offsets.forEach((offset, child) => {
      const stage = stageAt(nowYear - offset);
      if (!stage) return;
      const name = `${child + 1}人目`;
      currentStages[stage.id] = currentStages[stage.id]
        ? `${currentStages[stage.id]}・${name}`
        : name;
    });
  }

  if (!peak) {
    return (
      <PageShell width="narrow">
        <PageHeader title="費用と分担" actions={actions} />
        <p className="mt-6 text-sm text-zinc-700">
          このロードマップは高校卒業までが対象です。お子さんの誕生日を確認してください。
        </p>
      </PageShell>
    );
  }

  const total = sumTotal(upcoming);
  const period = isParent ? "これから高校卒業まで" : "生まれてから高校卒業まで";
  const plan = peakPlan(upcoming, nowYear ?? 0);
  const income = scenario.incomeMan === null ? "" : `世帯年収${scenario.incomeMan}万円・`;
  const shareText = `「費用と分担」で見てみたよ。\n子ども${offsets.length}人で、${period}に約${formatManYen(total)}（預貯金は別）。一番かかる年は約${formatManYen(peak.total)}。`;

  return (
    <PageShell width="narrow">
      <PageHeader
        title="費用と分担"
        description={`子ども${offsets.length}人・${income}${scenario.dualIncome ? "共働き" : "働き手は1人"}`}
        actions={actions}
      />
      {notice}

      <section className="mt-8">
        <h2 className="text-lg font-bold text-zinc-950">いくらかかる？</h2>
        <p className="mt-2 text-sm text-zinc-600">{period}</p>
        <p className="text-3xl font-extrabold tracking-tight text-zinc-950">
          約{formatManYen(total)}
        </p>
        <div className="mt-4">
          <CostChart timeline={upcoming} nowYear={nowYear} />
        </div>
        <div className="mt-6 space-y-4">
          {!isParent && offsets.length > 1 ? (
            <ChoiceGroup
              legend="きょうだいの年の差"
              value={scenario.ageGap}
              onChange={(ageGap) => onScenarioChange({ ageGap })}
              options={[1, 2, 3, 4].map((gap) => ({ value: gap, label: `${gap}歳` }))}
            />
          ) : null}
          {visibleLevels.map(({ level, label }) => (
            <div key={level} className="grid grid-cols-[4rem_1fr] items-center gap-3">
              <span className="text-sm font-semibold text-zinc-800" aria-hidden="true">
                {label}
              </span>
              <ChoiceGroup
                legend={label}
                hideLegend
                value={scenario.schools[level]}
                onChange={(kind) =>
                  onScenarioChange({ schools: { ...scenario.schools, [level]: kind } })
                }
                options={schoolKinds}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold text-zinc-950">いつ、何が起きる？</h2>
        <p className="mt-2 text-sm text-zinc-600">
          金額は子ども1人あたりの1年分です。時期を開くと、手続きや分担も見られます。
        </p>
        <Link
          href="/roadmap"
          className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
        >
          時期ごとのロードマップを見る
          <ArrowRight size={14} className="shrink-0" />
        </Link>
        <StageList
          schools={scenario.schools}
          dualIncome={scenario.dualIncome}
          currentStages={currentStages}
        />
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold text-zinc-950">どう備える？</h2>
        {plan ? (
          <PreparePanel
            isParent={isParent}
            plan={plan}
            monthlyAverage={total / upcoming.length / 12}
            peakTotal={peak.total}
            allowance={childAllowanceTotal(offsets, nowYear ?? 0)}
            incomeMan={scenario.incomeMan}
            dualIncome={scenario.dualIncome}
            answers={answers}
            onAnswersChange={onAnswersChange}
            sharedSave={sharedSave}
            shareText={shareText}
            shareUrl={() => `${window.location.origin}/cost${encodeShare(scenario, answers)}`}
          />
        ) : null}
      </section>

      <footer className="mt-12 border-t border-zinc-200 pt-4 text-xs leading-relaxed text-zinc-600">
        <p>
          金額は全国平均から計算した目安で、預貯金・保険、住宅費、大学の費用は含みません。2人目以降も1人目と同じ額で計算し、児童手当などの支援は引いていません。
        </p>
        <p className="mt-2">
          出典：
          <a className="underline" href="https://www.ncchd.go.jp/press/2025/1016.pdf">
            国立成育医療研究センター「子育て費用」調査（2024年）
          </a>
          、
          <a
            className="underline"
            href="https://www.mext.go.jp/content/20260116-mxt_chousa01-000039333_3.pdf"
          >
            文部科学省「子供の学習費調査」（令和5年度・訂正後）
          </a>
        </p>
      </footer>
    </PageShell>
  );
}
