import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildTimeline,
  childAllowanceTotal,
  childYearCost,
  formatManYen,
  indexLabel,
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
  });
});
