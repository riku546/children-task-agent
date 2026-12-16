import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  decisionProgress,
  defaultAnswers,
  parseAnswers,
  type RoadmapAnswers,
  swapPerspective,
  visibleDecisions
} from "./roadmap-decisions.ts";
import { defaultProfile, parseProfile } from "./roadmap-profile.ts";

const answered: RoadmapAnswers = {
  leave: "both",
  pickup: "me",
  grade1: "partner",
  school: "public",
  saving: 20_000,
  belongings: "me",
  paperwork: "turns",
  events: "undecided"
};

describe("decisionProgress", () => {
  it("はじめは全部「まだ」", () => {
    assert.deepEqual(decisionProgress(defaultAnswers, true), { decided: 0, total: 8 });
  });

  it("決まった数を数える", () => {
    assert.deepEqual(decisionProgress(answered, true), { decided: 7, total: 8 });
  });

  it("働き手が1人なら、急な呼び出しの質問は出さず数えない", () => {
    assert.equal(
      visibleDecisions(false).some((decision) => decision.id === "pickup"),
      false
    );
    assert.deepEqual(decisionProgress(answered, false), { decided: 6, total: 7 });
  });
});

describe("swapPerspective", () => {
  it("自分と相手だけを入れ替える", () => {
    assert.deepEqual(swapPerspective(answered), {
      ...answered,
      pickup: "partner",
      grade1: "me",
      belongings: "partner"
    });
  });

  it("2回入れ替えると元に戻る", () => {
    assert.deepEqual(swapPerspective(swapPerspective(answered)), answered);
  });
});

describe("parseAnswers", () => {
  it("保存した答えを読み戻せる", () => {
    assert.deepEqual(parseAnswers(JSON.stringify(answered)), answered);
  });

  it("まだ答えを保存していない端末は、全部「まだ」", () => {
    assert.deepEqual(parseAnswers(null), defaultAnswers);
    assert.deepEqual(parseAnswers("{"), defaultAnswers);
    assert.deepEqual(parseAnswers("null"), defaultAnswers);
  });

  it("読めない項目だけ「まだ」に戻す", () => {
    const raw = JSON.stringify({ ...answered, leave: "grandma", saving: -5 });
    assert.deepEqual(parseAnswers(raw), { ...answered, leave: "undecided", saving: null });
  });
});

describe("前の形式の保存データ", () => {
  it("答えを持たない条件も、そのまま読み込める", () => {
    // PR #32 の時点で保存していた形
    const saved = JSON.stringify({
      situation: "parent",
      childCount: 2,
      birthDates: ["2019-05-01", "2022-06-01"],
      incomeMan: 800,
      dualIncome: true,
      ageGap: 3,
      schools: { elementary: "public", junior: "private", high: "public" }
    });
    assert.equal(parseProfile(saved)?.incomeMan, 800);
    assert.deepEqual(parseProfile(JSON.stringify(defaultProfile)), defaultProfile);
  });
});
