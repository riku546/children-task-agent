import { z } from "zod";

/** 「自分」「相手」は、その画面を見ている人から見た呼び方 */
const whoChoice = z.enum(["me", "partner", "turns", "undecided"]);
const leaveChoice = z.enum(["me", "partner", "both", "undecided"]);
const schoolChoice = z.enum(["public", "private", "undecided"]);
/** 毎月の貯金（円）。null は「まだ」 */
const savingChoice = z.number().int().min(1_000).max(10_000_000).nullable();

export const answersSchema = z
  .object({
    leave: leaveChoice,
    pickup: whoChoice,
    grade1: whoChoice,
    school: schoolChoice,
    saving: savingChoice,
    belongings: whoChoice,
    paperwork: whoChoice,
    events: whoChoice
  })
  .strict();

export type RoadmapAnswers = z.infer<typeof answersSchema>;
export type DecisionId = keyof RoadmapAnswers;

export const defaultAnswers: RoadmapAnswers = {
  leave: "undecided",
  pickup: "undecided",
  grade1: "undecided",
  school: "undecided",
  saving: null,
  belongings: "undecided",
  paperwork: "undecided",
  events: "undecided"
};

export type Decision = {
  id: DecisionId;
  text: string;
  group: "family" | "prints";
  /** 共働きの家庭にだけ聞く */
  dualIncomeOnly?: boolean;
};

export const decisions: Decision[] = [
  { id: "leave", text: "育休はだれがとる？", group: "family" },
  { id: "pickup", text: "急な呼び出しはどちらが行く？", group: "family", dualIncomeOnly: true },
  { id: "grade1", text: "小1の朝と放課後はどちらが見る？", group: "family" },
  { id: "school", text: "中学・高校は公立？私立？", group: "family" },
  { id: "saving", text: "山の年に向けて、毎月いくら貯める？", group: "family" },
  { id: "belongings", text: "持ち物の準備", group: "prints" },
  { id: "paperwork", text: "提出物と集金", group: "prints" },
  { id: "events", text: "行事の参加", group: "prints" }
];

export function visibleDecisions(dualIncome: boolean): Decision[] {
  return decisions.filter((decision) => dualIncome || !decision.dualIncomeOnly);
}

export function isDecided(answers: RoadmapAnswers, id: DecisionId): boolean {
  const value = answers[id];
  return value !== null && value !== "undecided";
}

/** 表示している質問のうち、決まった数 */
export function decisionProgress(answers: RoadmapAnswers, dualIncome: boolean) {
  const visible = visibleDecisions(dualIncome);
  return {
    decided: visible.filter((decision) => isDecided(answers, decision.id)).length,
    total: visible.length
  };
}

const swapWho = <T extends string>(value: T): T =>
  (value === "me" ? "partner" : value === "partner" ? "me" : value) as T;

/** 相手の画面で見せるために「自分」と「相手」を入れ替える */
export function swapPerspective(answers: RoadmapAnswers): RoadmapAnswers {
  return {
    ...answers,
    leave: swapWho(answers.leave),
    pickup: swapWho(answers.pickup),
    grade1: swapWho(answers.grade1),
    belongings: swapWho(answers.belongings),
    paperwork: swapWho(answers.paperwork),
    events: swapWho(answers.events)
  };
}

/** 答えは端末の中だけに保存する。条件（childcare-roadmap-v1）とは別に持つ */
export const ROADMAP_ANSWERS_STORAGE_KEY = "childcare-roadmap-answers-v1";

/** 端末に残っていた答えを読む。読めない項目は「まだ」に戻す */
export function parseAnswers(raw: string | null): RoadmapAnswers {
  if (!raw) return defaultAnswers;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return defaultAnswers;
  }
  if (!value || typeof value !== "object") return defaultAnswers;
  const record = value as Record<string, unknown>;
  const answers = { ...defaultAnswers };
  for (const [id, schema] of Object.entries(answersSchema.shape)) {
    const parsed = schema.safeParse(record[id]);
    if (parsed.success) Object.assign(answers, { [id]: parsed.data });
  }
  return answers;
}
