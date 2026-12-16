"use client";

import { useEffect, useMemo, useState } from "react";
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
  peakYear,
  type SchoolKind,
  type SchoolLevel,
  schoolLevelAt,
  sumTotal
} from "@/lib/roadmap-cost";
import {
  childPlan,
  defaultProfile,
  parseProfile,
  ROADMAP_STORAGE_KEY,
  type RoadmapProfile
} from "@/lib/roadmap-profile";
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

export default function RoadmapPage() {
  const [profile, setProfile] = useState(defaultProfile);
  const [view, setView] = useState<"loading" | "setup" | "result">("loading");

  useEffect(() => {
    let saved: RoadmapProfile | null = null;
    try {
      saved = parseProfile(window.localStorage.getItem(ROADMAP_STORAGE_KEY));
    } catch {
      // 保存が使えない端末でも、入力からはじめれば使える
    }
    if (saved) setProfile(saved);
    setView(saved ? "result" : "setup");
  }, []);

  function save(next: RoadmapProfile) {
    setProfile(next);
    try {
      window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 保存できなくても、この画面の表示は続ける
    }
  }

  if (view !== "result") {
    return (
      <PageShell width="narrow">
        <PageHeader
          title="子育てロードマップ"
          description="いつ、何が、いくらかかるのか。生まれてから高校卒業までを先に見てみましょう。"
        />
        {view === "setup" ? (
          <RoadmapSetup
            initial={profile}
            onSubmit={(next) => {
              save(next);
              setView("result");
              window.scrollTo({ top: 0 });
            }}
          />
        ) : null}
      </PageShell>
    );
  }

  return <RoadmapResult profile={profile} onChange={save} onEdit={() => setView("setup")} />;
}

type ResultProps = {
  profile: RoadmapProfile;
  onChange: (profile: RoadmapProfile) => void;
  onEdit: () => void;
};

function RoadmapResult({ profile, onChange, onEdit }: ResultProps) {
  const isParent = profile.situation === "parent";
  const { offsets, nowYear } = useMemo(() => childPlan(profile), [profile]);
  const timeline = useMemo(
    () => buildTimeline(offsets, profile.schools),
    [offsets, profile.schools]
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

  const editButton = (
    <button type="button" onClick={onEdit} className="button-secondary border border-zinc-300">
      条件を変える
    </button>
  );

  if (!peak) {
    return (
      <PageShell width="narrow">
        <PageHeader title="うちの18年" actions={editButton} />
        <p className="mt-6 text-sm text-zinc-700">
          このロードマップは高校卒業までが対象です。お子さんの誕生日を確認してください。
        </p>
      </PageShell>
    );
  }

  const total = sumTotal(upcoming);
  const period = isParent ? "これから高校卒業まで" : "生まれてから高校卒業まで";
  const shareText = `子育てロードマップで見てみたよ。\n子ども${offsets.length}人で、${period}に約${formatManYen(total)}（預貯金は別）。一番かかる年は約${formatManYen(peak.total)}。`;

  return (
    <PageShell width="narrow">
      <PageHeader
        title="うちの18年"
        description={`子ども${offsets.length}人・世帯年収${profile.incomeMan}万円・${profile.dualIncome ? "共働き" : "働き手は1人"}`}
        actions={editButton}
      />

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
          {!isParent && profile.childCount > 1 ? (
            <ChoiceGroup
              legend="きょうだいの年の差"
              value={profile.ageGap}
              onChange={(ageGap) => onChange({ ...profile, ageGap })}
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
                value={profile.schools[level]}
                onChange={(kind) =>
                  onChange({ ...profile, schools: { ...profile.schools, [level]: kind } })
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
        <StageList
          schools={profile.schools}
          dualIncome={profile.dualIncome}
          currentStages={currentStages}
        />
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold text-zinc-950">どう備える？</h2>
        <PreparePanel
          monthlyAverage={total / upcoming.length / 12}
          peakTotal={peak.total}
          allowance={childAllowanceTotal(offsets, nowYear ?? 0)}
          incomeMan={profile.incomeMan}
          dualIncome={profile.dualIncome}
          shareText={shareText}
        />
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
