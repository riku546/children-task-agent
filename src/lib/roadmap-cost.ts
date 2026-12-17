/**
 * 子育てロードマップの費用試算。
 * - 生活費と未就学の保育・教育費: 国立成育医療研究センター 2024年調査（第一子の平均。預貯金・保険は除く）
 * - 小学校〜高校の学習費: 文部科学省 令和5年度子供の学習費調査（2026年1月訂正後）
 * どちらも全国平均の目安で、支援制度による減額は含まない。
 */

export type SchoolKind = "public" | "private";
export type SchoolLevel = "elementary" | "junior" | "high";
export type SchoolChoice = Record<SchoolLevel, SchoolKind>;

/** 0〜6歳（未就学）と小1〜高3。添字は学年の年度差と同じ（小1 = 7、高3 = 18） */
export const CHILD_YEARS = 19;
export const FIRST_GRADE_INDEX = 7;
export const JUNIOR_INDEX = 13;
export const HIGH_INDEX = 16;

/** 衣類・食費・生活用品・医療・携帯・おこづかい・お祝い行事・レジャーの合計（円/年） */
const LIVING_COST = [
  566_883, 763_897, 593_509, 747_612, 674_365, 654_337, 698_298, 860_246, 782_054, 879_873, 772_987,
  854_950, 768_694, 966_891, 1_039_160, 940_324, 1_154_103, 1_167_881, 1_062_130
];

/** 保育費・学校外教育費・学校外活動費の合計（未就学、円/年） */
const PRESCHOOL_COST = [19_026, 76_106, 115_958, 174_893, 170_621, 140_532, 197_411];

/** 小学生の保育費。学童など、学習費調査に含まれない分（円/年） */
const AFTER_SCHOOL_CARE_COST = [63_591, 21_678, 16_926, 12_198, 5_877, 2_275];

const SCHOOL_COST: Record<SchoolLevel, Record<SchoolKind, number>> = {
  elementary: { public: 366_599, private: 1_741_516 },
  junior: { public: 542_450, private: 1_560_359 },
  high: { public: 596_954, private: 1_179_261 }
};

export function schoolLevelAt(index: number): SchoolLevel | null {
  if (index < FIRST_GRADE_INDEX || index >= CHILD_YEARS) return null;
  if (index < JUNIOR_INDEX) return "elementary";
  if (index < HIGH_INDEX) return "junior";
  return "high";
}

/** 子ども1人の1年分の費用。範囲外（生まれる前・高校卒業後）は0 */
export function childYearCost(index: number, schools: SchoolChoice): number {
  if (!Number.isInteger(index) || index < 0 || index >= CHILD_YEARS) return 0;
  const level = schoolLevelAt(index);
  if (!level) return LIVING_COST[index] + PRESCHOOL_COST[index];
  const afterSchool = AFTER_SCHOOL_CARE_COST[index - FIRST_GRADE_INDEX] ?? 0;
  return LIVING_COST[index] + afterSchool + SCHOOL_COST[level][schools[level]];
}

export type TimelineYear = {
  /** 1人目が生まれてからの年数 */
  year: number;
  /** 子どもごとの学年の添字。範囲外は null */
  childIndexes: (number | null)[];
  costs: number[];
  total: number;
};

/** offsets は1人目を0としたときの学年差。例: 3歳差のきょうだいは [0, 3] */
export function buildTimeline(offsets: number[], schools: SchoolChoice): TimelineYear[] {
  if (offsets.length === 0) return [];
  const length = CHILD_YEARS + Math.max(...offsets);
  return Array.from({ length }, (_, year) => {
    const childIndexes = offsets.map((offset) => {
      const index = year - offset;
      return index >= 0 && index < CHILD_YEARS ? index : null;
    });
    const costs = childIndexes.map((index) => (index === null ? 0 : childYearCost(index, schools)));
    return { year, childIndexes, costs, total: costs.reduce((sum, cost) => sum + cost, 0) };
  });
}

export function peakYear(timeline: TimelineYear[]): TimelineYear | null {
  return timeline.reduce<TimelineYear | null>(
    (peak, item) => (!peak || item.total > peak.total ? item : peak),
    null
  );
}

export function sumTotal(timeline: TimelineYear[]): number {
  return timeline.reduce((sum, item) => sum + item.total, 0);
}

export type PeakPlan = {
  /** いまから山の年までの年数。0 なら今年が山 */
  yearsToPeak: number;
  /** 山の1年に、表示期間の1年あたりの平均より多くかかる額（円） */
  peakExtra: number;
  /** 山の1年分の上乗せを、山までに毎月準備する額（千円単位）。今年が山なら null */
  monthly: number | null;
  /** 平均より多くかかる年の数 */
  aboveAverageYears: number;
  /** 平均より多くかかる年の、平均を超えた分の合計（円） */
  aboveAverageTotal: number;
};

/**
 * 費用の山に向けた準備の目安。
 * monthly は山の1年分だけの計算で、（山の年の費用 − 表示期間の1年あたりの平均）÷ 山までの月数 を千円単位に丸める。
 * 平均より多くかかる年はほかにもあるので、その年数と合計も返す。
 * fromYear は「いま」が1人目の誕生から何年目か。これからの家庭は 0（生まれた年から数える）。
 */
export function peakPlan(timeline: TimelineYear[], fromYear = 0): PeakPlan | null {
  const peak = peakYear(timeline);
  if (!peak) return null;
  const average = sumTotal(timeline) / timeline.length;
  const peakExtra = Math.max(0, peak.total - average);
  const above = timeline.filter((item) => item.total > average);
  const aboveAverageTotal = above.reduce((sum, item) => sum + item.total - average, 0);
  const yearsToPeak = Math.max(0, peak.year - fromYear);
  const monthly =
    yearsToPeak === 0 ? null : Math.round(peakExtra / (yearsToPeak * 12) / 1_000) * 1_000;
  return {
    yearsToPeak,
    peakExtra,
    monthly,
    aboveAverageYears: above.length,
    aboveAverageTotal
  };
}

/**
 * 児童手当の総額の概算（2024年10月からの制度）。
 * 年度の真ん中で生まれたとして計算する。第3子以降は、上の子が22歳になる年度末まで数える。
 */
export function childAllowanceTotal(offsets: number[], fromYear = 0): number {
  const sorted = [...offsets].sort((a, b) => a - b);
  let total = 0;
  sorted.forEach((offset, order) => {
    for (let index = 0; index < CHILD_YEARS; index += 1) {
      const year = offset + index;
      if (year < fromYear) continue;
      const olderCount = sorted.slice(0, order).filter((older) => year - older <= 22).length;
      if (olderCount >= 2) {
        total += 30_000 * (index === 0 ? 6 : 12);
      } else if (index === 0) {
        total += 15_000 * 6;
      } else if (index < 3) {
        total += 15_000 * 12;
      } else if (index === 3) {
        total += 15_000 * 6 + 10_000 * 6;
      } else {
        total += 10_000 * 12;
      }
    }
  });
  return total;
}

/**
 * 誕生日から、生まれた年度を0とした年度の差を返す。4月1日生まれは前の学年に入る。
 * 生まれる前や不正な日付は null。
 */
export function schoolYearIndex(birthDate: string, now: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const birth = new Date(year, month - 1, day);
  if (birth.getMonth() !== month - 1 || birth.getDate() !== day) return null;
  if (birth.getTime() > now.getTime()) return null;
  const isEarlyBorn = month < 4 || (month === 4 && day === 1);
  const cohort = isEarlyBorn ? year - 1 : year;
  return Math.max(0, currentSchoolYear(now) - cohort);
}

/** 4月はじまりの年度。2027年3月は2026年度 */
export function currentSchoolYear(now: Date = new Date()): number {
  return now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
}

export function indexLabel(index: number): string {
  if (index < 0) return "誕生前";
  if (index < FIRST_GRADE_INDEX) return `${index}歳`;
  if (index < JUNIOR_INDEX) return `小${index - FIRST_GRADE_INDEX + 1}`;
  if (index < HIGH_INDEX) return `中${index - JUNIOR_INDEX + 1}`;
  if (index < CHILD_YEARS) return `高${index - HIGH_INDEX + 1}`;
  return "高校卒業後";
}

/** 千円単位の金額を「1万6千円」のように表す */
export function formatThousandYen(yen: number): string {
  const thousands = Math.round(yen / 1_000);
  const man = Math.floor(thousands / 10);
  const sen = thousands % 10;
  if (man === 0) return `${sen}千円`;
  return `${man.toLocaleString("ja-JP")}万${sen === 0 ? "" : `${sen}千`}円`;
}

export function formatManYen(yen: number): string {
  const man = Math.round(yen / 10_000);
  return `${(man >= 1_000 ? Math.round(man / 10) * 10 : man).toLocaleString("ja-JP")}万円`;
}
