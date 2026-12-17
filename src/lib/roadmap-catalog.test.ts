import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeBurdenRatio,
  getRoadmapStage,
  getStageRelation,
  inferRoadmapStageFromText,
  ROADMAP_STAGES,
  resolveCurrentStage
} from "./roadmap/catalog.ts";

describe("roadmap catalog", () => {
  it("contains 5 ordered stages with elementary_1 marked as peak", () => {
    assert.equal(ROADMAP_STAGES.length, 5);
    assert.equal(getRoadmapStage("elementary_1")?.isPeak, true);
    assert.equal(getRoadmapStage("age_0")?.isPeak, false);
  });

  it("resolves current stage from lifeStage and explicit stage", () => {
    assert.equal(resolveCurrentStage("pre_marriage"), "pregnancy");
    assert.equal(resolveCurrentStage("pregnant"), "pregnancy");
    assert.equal(resolveCurrentStage("has_children", "preschool_prep"), "preschool_prep");
    assert.equal(resolveCurrentStage("has_children"), "age_0");
  });

  it("computes past, current, and future stage relations", () => {
    assert.equal(getStageRelation("pregnancy", "age_1_2"), "past");
    assert.equal(getStageRelation("age_1_2", "age_1_2"), "current");
    assert.equal(getStageRelation("elementary_1", "age_1_2"), "future");
  });

  it("infers roadmap stage from document text and falls back cleanly", () => {
    assert.equal(
      inferRoadmapStageFromText("入学説明会のお知らせ 持ち物：上履き 学童の申込"),
      "elementary_1"
    );
    assert.equal(inferRoadmapStageFromText("入園説明会 お昼寝布団と名前シール"), "preschool_prep");
    assert.equal(inferRoadmapStageFromText("保育園見学と就労証明書の提出"), "age_1_2");
    assert.equal(inferRoadmapStageFromText("生後2か月の予防接種予診票"), "age_0");
    assert.equal(inferRoadmapStageFromText("母子手帳と妊婦健診の案内"), "pregnancy");
    assert.equal(inferRoadmapStageFromText("一般的なお知らせ", "preschool_prep"), "preschool_prep");
  });

  it("computes mama/papa burden ratio with and without overrides", () => {
    const stage = getRoadmapStage("elementary_1");
    assert.ok(stage);
    const defaultRatio = computeBurdenRatio(stage);
    assert.equal(defaultRatio.mamaPercent + defaultRatio.papaPercent, 100);
    assert.ok(defaultRatio.mamaPercent > defaultRatio.papaPercent);

    const balanced = computeBurdenRatio(stage, {
      e1_1: "ふたり",
      e1_2: "ふたり",
      e1_3: "ふたり",
      e1_4: "ふたり"
    });
    assert.deepEqual(balanced, { mamaPercent: 50, papaPercent: 50 });
  });
});
