import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultAnswers, type RoadmapAnswers } from "./roadmap-decisions.ts";
import { defaultProfile, type RoadmapScenario, scenarioFromProfile } from "./roadmap-profile.ts";
import { decodeShare, encodeShare, SHARE_HASH_PREFIX } from "./roadmap-share.ts";

const now = new Date(2026, 11, 16);

const answers: RoadmapAnswers = {
  ...defaultAnswers,
  leave: "me",
  pickup: "partner",
  school: "private",
  saving: 30_000,
  paperwork: "turns"
};

const parentScenario = scenarioFromProfile(
  {
    ...defaultProfile,
    situation: "parent",
    childCount: 2,
    birthDates: ["2019-05-01", "2022-06-01"],
    incomeMan: 800
  },
  now
);

function encodePayload(payload: unknown) {
  return `${SHARE_HASH_PREFIX}${Buffer.from(JSON.stringify(payload)).toString("base64url")}`;
}

const validPayload = {
  v: 1,
  situation: "future",
  offsets: [0, 4],
  nowYear: null,
  year: 2026,
  dualIncome: true,
  schools: { elementary: "public", junior: "public", high: "private" },
  answers: defaultAnswers
};

describe("encodeShare", () => {
  it("年収と誕生日はリンクに入れない", () => {
    const hash = encodeShare(parentScenario, answers, now);
    assert.ok(hash.startsWith(SHARE_HASH_PREFIX));
    const json = atob(hash.slice(SHARE_HASH_PREFIX.length).replace(/-/g, "+").replace(/_/g, "/"));
    assert.equal(json.includes("800"), false);
    assert.equal(json.includes("income"), false);
    assert.equal(json.includes("2019"), false);
    assert.equal(json.includes("birth"), false);
    assert.equal(JSON.parse(json).nowYear, 7);
  });
});

describe("decodeShare", () => {
  it("受け取った人には、自分と相手を入れ替えて見せる", () => {
    const shared = decodeShare(encodeShare(parentScenario, answers, now), now);
    assert.ok(shared);
    assert.deepEqual(shared.answers, {
      ...answers,
      leave: "partner",
      pickup: "me"
    });
  });

  it("学年差と、いまの年が引き継がれ、年収は持たない", () => {
    const shared = decodeShare(encodeShare(parentScenario, answers, now), now);
    const expected: RoadmapScenario = { ...parentScenario, incomeMan: null };
    assert.deepEqual(shared?.scenario, expected);
  });

  it("年度が変わってから開くと、その分だけ学年を進める", () => {
    const hash = encodeShare(parentScenario, answers, now);
    assert.equal(decodeShare(hash, new Date(2027, 2, 31))?.scenario.nowYear, 7);
    assert.equal(decodeShare(hash, new Date(2028, 4, 1))?.scenario.nowYear, 9);
  });

  it("これからの家庭は、年の差をそのまま使う", () => {
    const shared = decodeShare(encodePayload(validPayload), now);
    assert.deepEqual(shared?.scenario, {
      situation: "future",
      offsets: [0, 4],
      nowYear: null,
      ageGap: 4,
      dualIncome: true,
      schools: validPayload.schools,
      incomeMan: null
    });
  });

  it("壊れたデータや想定外の値は null", () => {
    const broken = [
      "",
      "#other=1",
      `${SHARE_HASH_PREFIX}`,
      `${SHARE_HASH_PREFIX}%%%`,
      `${SHARE_HASH_PREFIX}${btoa("{")}`,
      encodePayload({ ...validPayload, v: 2 }),
      encodePayload({ ...validPayload, incomeMan: 800 }),
      encodePayload({ ...validPayload, offsets: [0, 4, 99] }),
      encodePayload({ ...validPayload, offsets: [3, 0] }),
      encodePayload({ ...validPayload, offsets: [0, 3, 5] }),
      encodePayload({ ...validPayload, offsets: [0, 6] }),
      encodePayload({ ...validPayload, nowYear: 3 }),
      encodePayload({ ...validPayload, situation: "parent", nowYear: null }),
      // 下の子がまだ生まれていない
      encodePayload({ ...validPayload, situation: "parent", nowYear: 2 }),
      // 全員が高校を卒業している
      encodePayload({ ...validPayload, situation: "parent", nowYear: 23 }),
      encodePayload({ ...validPayload, schools: { elementary: "public" } }),
      encodePayload({ ...validPayload, answers: { ...defaultAnswers, leave: "grandma" } }),
      encodePayload({ ...validPayload, answers: { ...defaultAnswers, saving: "1万" } })
    ];
    for (const hash of broken) {
      assert.equal(decodeShare(hash, now), null, hash);
    }
  });
});
