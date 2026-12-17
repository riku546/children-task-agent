import { z } from "zod";
import { CHILD_YEARS, currentSchoolYear } from "./roadmap-cost.ts";
import { answersSchema, type RoadmapAnswers, swapPerspective } from "./roadmap-decisions.ts";
import type { RoadmapScenario } from "./roadmap-profile.ts";

/**
 * 「相手に送って話す」のリンク。データは URL の # より後ろに入れるので、サーバーには送られない。
 * 年収と誕生日は入れず、学年差と、作った年度の時点で1人目が何年目かだけを持たせる。
 */
export const SHARE_HASH_PREFIX = "#share=";

const schoolKind = z.enum(["public", "private"]);
const childOffset = z
  .number()
  .int()
  .min(0)
  .max(CHILD_YEARS - 1);

const sharePayloadSchema = z
  .object({
    v: z.literal(1),
    situation: z.enum(["future", "pregnant", "parent"]),
    offsets: z.array(childOffset).min(1).max(3),
    nowYear: z
      .number()
      .int()
      .min(0)
      .max(CHILD_YEARS * 2)
      .nullable(),
    /** リンクを作った年度 */
    year: z.number().int().min(2000).max(2100),
    dualIncome: z.boolean(),
    schools: z.object({ elementary: schoolKind, junior: schoolKind, high: schoolKind }).strict(),
    /** 送った人から見た答え */
    answers: answersSchema
  })
  .strict();

type SharePayload = z.infer<typeof sharePayloadSchema>;

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(encoded: string) {
  const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

/** いま見ている条件と答えから、共有リンクの # 以降を作る */
export function encodeShare(
  scenario: RoadmapScenario,
  answers: RoadmapAnswers,
  now: Date = new Date()
): string {
  const payload: SharePayload = {
    v: 1,
    situation: scenario.situation,
    offsets: scenario.offsets,
    nowYear: scenario.situation === "parent" ? scenario.nowYear : null,
    year: currentSchoolYear(now),
    dualIncome: scenario.dualIncome,
    schools: scenario.schools,
    answers
  };
  return `${SHARE_HASH_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export type SharedRoadmap = { scenario: RoadmapScenario; answers: RoadmapAnswers };

/**
 * 共有リンクの # 以降を読み、受け取った人の画面用に直す。
 * 「自分」と「相手」を入れ替え、作ってから進んだ年度の分だけ子どもの学年を進める。
 * 壊れたデータや想定外の値は null。
 */
export function decodeShare(hash: string, now: Date = new Date()): SharedRoadmap | null {
  if (!hash.startsWith(SHARE_HASH_PREFIX)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(hash.slice(SHARE_HASH_PREFIX.length)));
  } catch {
    return null;
  }
  const parsed = sharePayloadSchema.safeParse(raw);
  if (!parsed.success) return null;
  const payload = parsed.data;
  const { offsets } = payload;
  if (offsets[0] !== 0 || offsets.some((offset, i) => i > 0 && offset < offsets[i - 1])) {
    return null;
  }

  const isParent = payload.situation === "parent";
  let nowYear: number | null = null;
  if (isParent) {
    if (payload.nowYear === null) return null;
    nowYear = payload.nowYear + Math.max(0, currentSchoolYear(now) - payload.year);
    const lastOffset = offsets[offsets.length - 1];
    // 全員が生まれていて、まだ高校を卒業していない子がいること
    if (nowYear < lastOffset || nowYear >= CHILD_YEARS + lastOffset) return null;
  } else {
    if (payload.nowYear !== null) return null;
    // これから・妊娠中は、同じ年の差で並べた形だけを受け付ける
    const gap = offsets[1] ?? 3;
    if (gap < 1 || gap > 4 || offsets.some((offset, i) => offset !== i * gap)) return null;
  }

  return {
    scenario: {
      situation: payload.situation,
      offsets,
      nowYear,
      ageGap: isParent ? 3 : (offsets[1] ?? 3),
      dualIncome: payload.dualIncome,
      schools: payload.schools,
      incomeMan: null
    },
    answers: swapPerspective(payload.answers)
  };
}
