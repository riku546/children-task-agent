import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { childPlan, defaultProfile, parseProfile } from "./roadmap-profile.ts";
import { roadmapStages, stageAt } from "./roadmap-stages.ts";

const now = new Date(2026, 11, 16);

describe("childPlan", () => {
  it("これからの家庭は人数と年の差から作る", () => {
    const plan = childPlan({ ...defaultProfile, childCount: 3, ageGap: 2 }, now);
    assert.deepEqual(plan, { offsets: [0, 2, 4], nowYear: null });
  });

  it("子どもがいる家庭は誕生日から作る。入力順は問わない", () => {
    const plan = childPlan(
      { ...defaultProfile, situation: "parent", birthDates: ["2022-06-01", "2019-05-01", ""] },
      now
    );
    assert.deepEqual(plan, { offsets: [0, 3], nowYear: 7 });
  });

  it("誕生日が未入力なら空", () => {
    const plan = childPlan({ ...defaultProfile, situation: "parent" }, now);
    assert.deepEqual(plan, { offsets: [], nowYear: null });
  });
});

describe("parseProfile", () => {
  it("保存した値を読み戻せる", () => {
    assert.deepEqual(parseProfile(JSON.stringify(defaultProfile)), defaultProfile);
  });

  it("壊れた値は使わない", () => {
    assert.equal(parseProfile(null), null);
    assert.equal(parseProfile("{"), null);
    assert.equal(parseProfile(JSON.stringify({ ...defaultProfile, ageGap: 99 })), null);
    assert.equal(parseProfile(JSON.stringify({ ...defaultProfile, schools: null })), null);
  });
});

describe("roadmapStages", () => {
  it("0歳から高3まで、すき間も重なりもない", () => {
    assert.equal(roadmapStages[0].start, 0);
    roadmapStages.slice(1).forEach((stage, i) => {
      assert.equal(stage.start, roadmapStages[i].end);
    });
    assert.equal(roadmapStages.at(-1)?.end, 19);
    assert.equal(stageAt(7)?.id, "elementary-1");
    assert.equal(stageAt(19), null);
  });
});
