import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildTimeline,
  childAllowanceTotal,
  childYearCost,
  currentSchoolYear,
  formatManYen,
  formatThousandYen,
  indexLabel,
  peakPlan,
  peakYear,
  type SchoolChoice,
  schoolYearIndex,
  sumTotal
} from "./roadmap-cost.ts";

const allPublic: SchoolChoice = { elementary: "public", junior: "public", high: "public" };

describe("childYearCost", () => {
  it("生活費と保育・学習費を合わせる", () => {
    assert.equal(childYearCost(0, allPublic), 585_909);
    assert.equal(childYearCost(7, allPublic), 1_290_436);
    assert.equal(childYearCost(18, allPublic), 1_659_084);
  });

  it("範囲外は0", () => {
    assert.equal(childYearCost(-1, allPublic), 0);
    assert.equal(childYearCost(19, allPublic), 0);
  });

  it("私立にした学校の分だけ増える", () => {
    const privateHigh: SchoolChoice = { ...allPublic, high: "private" };
    assert.equal(childYearCost(12, privateHigh), childYearCost(12, allPublic));
    assert.equal(
      childYearCost(16, privateHigh) - childYearCost(16, allPublic),
      1_179_261 - 596_954
    );
  });
});

describe("buildTimeline", () => {
  it("3歳差の2人は22年分で、上の子が高校・下の子が中学の年が山になる", () => {
    const timeline = buildTimeline([0, 3], allPublic);
    assert.equal(timeline.length, 22);
    assert.equal(sumTotal(timeline), sumTotal(buildTimeline([0], allPublic)) * 2);
    assert.deepEqual(peakYear(timeline)?.childIndexes, [17, 14]);
  });

  it("子どもがいなければ空", () => {
    assert.deepEqual(buildTimeline([], allPublic), []);
    assert.equal(peakYear([]), null);
  });
});

describe("peakPlan", () => {
  const allPrivate: SchoolChoice = { elementary: "private", junior: "private", high: "private" };

  it("これから・2人・4歳差・全部私立なら、11年後・1年分 約217万円・月 約1万6千円・12年で約1,690万円", () => {
    const plan = peakPlan(buildTimeline([0, 4], allPrivate));
    assert.ok(plan);
    assert.equal(plan.yearsToPeak, 11);
    assert.equal(formatManYen(plan.peakExtra), "217万円");
    assert.equal(plan.monthly, 16_000);
    assert.equal(formatThousandYen(plan.monthly ?? 0), "1万6千円");
    assert.equal(plan.aboveAverageYears, 12);
    assert.equal(formatManYen(plan.aboveAverageTotal), "1,690万円");
  });

  it("平均より多い年の上乗せの合計は、少ない年の不足の合計と同じになる", () => {
    const timeline = buildTimeline([0, 3], allPublic);
    const plan = peakPlan(timeline);
    assert.ok(plan);
    const average = sumTotal(timeline) / timeline.length;
    const below = timeline
      .filter((item) => item.total <= average)
      .reduce((sum, item) => sum + average - item.total, 0);
    assert.ok(Math.abs(plan.aboveAverageTotal - below) < 1);
    assert.ok(plan.aboveAverageTotal >= plan.peakExtra);
  });

  it("（山の年 − 1年あたりの平均）÷ 山までの月数を千円単位に丸める", () => {
    const timeline = buildTimeline([0, 3], allPublic);
    const peak = peakYear(timeline);
    assert.ok(peak);
    const average = sumTotal(timeline) / timeline.length;
    const expected = Math.round((peak.total - average) / (peak.year * 12) / 1_000) * 1_000;
    assert.equal(peakPlan(timeline)?.monthly, expected);
  });

  it("子どもがいる家庭は、いまの年から数える", () => {
    const timeline = buildTimeline([0, 3], allPublic).filter((item) => item.year >= 10);
    assert.equal(peakPlan(timeline, 10)?.yearsToPeak, (peakYear(timeline)?.year ?? 0) - 10);
  });

  it("今年が山なら割り算をしない", () => {
    const timeline = buildTimeline([0], allPublic).filter((item) => item.year >= 17);
    assert.equal(peakYear(timeline)?.year, 17);
    const plan = peakPlan(timeline, 17);
    assert.equal(plan?.yearsToPeak, 0);
    assert.equal(plan?.monthly, null);
    assert.ok((plan?.peakExtra ?? 0) > 0);
  });

  it("期間がなければ null", () => {
    assert.equal(peakPlan([]), null);
  });
});

describe("childAllowanceTotal", () => {
  it("1人なら240万円、2人ならその2倍", () => {
    assert.equal(childAllowanceTotal([0]), 2_400_000);
    assert.equal(childAllowanceTotal([0, 3]), 4_800_000);
  });

  it("3人目は上の子が22歳の年度末まで月3万円", () => {
    // 3歳差の3人。長子が23歳になる年度から、3人目は第2子として数える
    const third = childAllowanceTotal([0, 3, 6]) - childAllowanceTotal([0, 3]);
    assert.equal(third, 30_000 * (6 + 16 * 12) + 10_000 * 2 * 12);
  });

  it("途中の年からの分だけを数えられる", () => {
    assert.equal(childAllowanceTotal([0], 18), 120_000);
  });
});

describe("schoolYearIndex", () => {
  const now = new Date(2026, 11, 16);

  it("学年の区切りは4月2日", () => {
    assert.equal(schoolYearIndex("2019-04-01", now), 8);
    assert.equal(schoolYearIndex("2019-04-02", now), 7);
    assert.equal(schoolYearIndex("2020-04-01", now), 7);
  });

  it("3月までは前の年度のまま", () => {
    assert.equal(schoolYearIndex("2019-05-01", new Date(2026, 2, 31)), 6);
    assert.equal(schoolYearIndex("2019-05-01", new Date(2026, 3, 1)), 7);
  });

  it("年度は4月はじまり", () => {
    assert.equal(currentSchoolYear(new Date(2027, 2, 31)), 2026);
    assert.equal(currentSchoolYear(new Date(2027, 3, 1)), 2027);
  });

  it("未来や不正な日付は null", () => {
    assert.equal(schoolYearIndex("2027-01-01", now), null);
    assert.equal(schoolYearIndex("2026-02-31", now), null);
    assert.equal(schoolYearIndex("", now), null);
  });
});

describe("表示", () => {
  it("学年と金額", () => {
    assert.deepEqual([0, 6, 7, 12, 13, 16, 18].map(indexLabel), [
      "0歳",
      "6歳",
      "小1",
      "小6",
      "中1",
      "高1",
      "高3"
    ]);
    assert.equal(formatManYen(45_166_656), "4,520万円");
    assert.equal(formatManYen(1_290_436), "129万円");
    assert.equal(formatThousandYen(8_000), "8千円");
    assert.equal(formatThousandYen(20_000), "2万円");
    assert.equal(formatThousandYen(123_000), "12万3千円");
  });
});
