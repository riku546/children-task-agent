import { type SchoolChoice, schoolYearIndex } from "./roadmap-cost.ts";

export type FamilySituation = "future" | "pregnant" | "parent";

export type RoadmapProfile = {
  situation: FamilySituation;
  childCount: 1 | 2 | 3;
  /** 子どもがいる家庭だけ使う。YYYY-MM-DD */
  birthDates: string[];
  /** 世帯年収（万円） */
  incomeMan: number;
  dualIncome: boolean;
  ageGap: number;
  schools: SchoolChoice;
};

export const defaultProfile: RoadmapProfile = {
  situation: "future",
  childCount: 1,
  birthDates: [""],
  incomeMan: 600,
  dualIncome: true,
  ageGap: 3,
  schools: { elementary: "public", junior: "public", high: "public" }
};

/** 保存するのは端末の中だけ。年収などを含むためサーバーには送らない */
export const ROADMAP_STORAGE_KEY = "childcare-roadmap-v1";

export type ChildPlan = { offsets: number[]; nowYear: number | null };

/** 子どもの学年差と、いまが1人目の誕生から何年目かを求める */
export function childPlan(profile: RoadmapProfile, now: Date = new Date()): ChildPlan {
  if (profile.situation !== "parent") {
    const offsets = Array.from({ length: profile.childCount }, (_, i) => i * profile.ageGap);
    return { offsets, nowYear: null };
  }
  const indexes = profile.birthDates
    .map((date) => schoolYearIndex(date, now))
    .filter((index): index is number => index !== null)
    .sort((a, b) => b - a);
  if (indexes.length === 0) return { offsets: [], nowYear: null };
  return { offsets: indexes.map((index) => indexes[0] - index), nowYear: indexes[0] };
}

function isSchoolKind(value: unknown) {
  return value === "public" || value === "private";
}

/** 端末に残っていた値を検証して読み込む。壊れていれば null */
export function parseProfile(raw: string | null): RoadmapProfile | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as RoadmapProfile;
    const valid =
      ["future", "pregnant", "parent"].includes(value.situation) &&
      [1, 2, 3].includes(value.childCount) &&
      Array.isArray(value.birthDates) &&
      value.birthDates.length <= 3 &&
      value.birthDates.every((date) => typeof date === "string") &&
      Number.isFinite(value.incomeMan) &&
      value.incomeMan > 0 &&
      typeof value.dualIncome === "boolean" &&
      [1, 2, 3, 4].includes(value.ageGap) &&
      isSchoolKind(value.schools?.elementary) &&
      isSchoolKind(value.schools?.junior) &&
      isSchoolKind(value.schools?.high);
    return valid ? value : null;
  } catch {
    return null;
  }
}
