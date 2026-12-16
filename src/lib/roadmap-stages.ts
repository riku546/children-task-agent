/** dualIncomeOnly は共働きの家庭にだけ見せる項目 */
export type StageItem = { text: string; dualIncomeOnly?: boolean };

export type RoadmapStage = {
  id: string;
  label: string;
  theme: string;
  /** 学年の添字の範囲（end は含まない）。roadmap-cost.ts と同じ数え方 */
  start: number;
  end: number;
  burdenPeak?: boolean;
  money: StageItem[];
  procedures: StageItem[];
  documents: StageItem[];
  sharing: StageItem[];
};

export const roadmapStages: RoadmapStage[] = [
  {
    id: "age-0",
    label: "0歳",
    theme: "出生の手続き・育休",
    start: 0,
    end: 1,
    money: [{ text: "ベビー用品、おむつ、ミルク" }],
    procedures: [
      { text: "出生届（生まれた日を含めて14日以内）" },
      { text: "児童手当の申請" },
      { text: "健康保険の加入、医療費助成の申請" },
      { text: "保育園の申込", dualIncomeOnly: true }
    ],
    documents: [{ text: "乳幼児健診と予防接種の案内" }],
    sharing: [{ text: "育休をだれが、どのくらい取るか" }, { text: "夜の授乳や寝かしつけの交代" }]
  },
  {
    id: "age-1-2",
    label: "1〜2歳",
    theme: "保活・復職",
    start: 1,
    end: 3,
    money: [
      { text: "保育料（世帯の住民税額と自治体で変わる）", dualIncomeOnly: true },
      { text: "服や靴の買い替え" }
    ],
    procedures: [
      { text: "保育園の見学と申込", dualIncomeOnly: true },
      { text: "就労証明書を勤務先に頼む", dualIncomeOnly: true },
      { text: "1歳6か月児健診" }
    ],
    documents: [
      { text: "入園の結果通知と入園説明会の案内", dualIncomeOnly: true },
      { text: "健診の案内" }
    ],
    sharing: [
      { text: "発熱で呼び出されたとき、どちらが迎えに行くか", dualIncomeOnly: true },
      { text: "朝の支度と寝かしつけ" }
    ]
  },
  {
    id: "age-3-6",
    label: "3〜6歳",
    theme: "園生活・入学準備",
    start: 3,
    end: 7,
    money: [
      { text: "保育料は原則無料。給食費や行事費は別にかかる" },
      { text: "習い事" },
      { text: "ランドセルと入学用品" }
    ],
    procedures: [{ text: "就学時健診" }, { text: "学童の申込", dualIncomeOnly: true }],
    documents: [
      { text: "毎月の園だよりと献立" },
      { text: "遠足や発表会のお知らせ" },
      { text: "入学説明会の案内" }
    ],
    sharing: [{ text: "行事の参加と持ち物の準備" }, { text: "習い事の送り迎え" }]
  },
  {
    id: "elementary-1",
    label: "小1",
    theme: "小1の壁",
    start: 7,
    end: 8,
    burdenPeak: true,
    money: [
      { text: "学用品、給食費（自治体により無償）" },
      { text: "学童の利用料", dualIncomeOnly: true }
    ],
    procedures: [{ text: "入学時の提出書類" }, { text: "学童の利用手続き", dualIncomeOnly: true }],
    documents: [
      { text: "ほぼ毎週のプリント" },
      { text: "時間割と持ち物のお知らせ" },
      { text: "保護者会の案内" }
    ],
    sharing: [
      { text: "保育園より遅い登校時間までの見守り", dualIncomeOnly: true },
      { text: "夏休みなど長い休みの過ごし方" },
      { text: "宿題と持ち物の確認" }
    ]
  },
  {
    id: "elementary-2-4",
    label: "小2〜4",
    theme: "小4の壁",
    start: 8,
    end: 11,
    money: [{ text: "習い事、塾" }],
    procedures: [{ text: "学童の継続申込。高学年は入りにくい地域もある", dualIncomeOnly: true }],
    documents: [{ text: "校外学習や行事のお知らせ" }],
    sharing: [
      { text: "放課後の居場所をどうするか", dualIncomeOnly: true },
      { text: "習い事の送り迎え" }
    ]
  },
  {
    id: "elementary-5-6",
    label: "小5〜6",
    theme: "中学の準備",
    start: 11,
    end: 13,
    money: [{ text: "塾（中学受験をするかで大きく変わる）" }, { text: "宿泊行事、制服" }],
    procedures: [{ text: "中学の入学手続き" }, { text: "受験する場合は出願" }],
    documents: [{ text: "宿泊行事の案内" }, { text: "中学の入学説明会" }],
    sharing: [{ text: "中学は公立か私立か" }, { text: "塾の送り迎えとお弁当" }]
  },
  {
    id: "junior-high",
    label: "中学生",
    theme: "部活・塾・高校受験",
    start: 13,
    end: 16,
    money: [{ text: "塾、部活の道具" }, { text: "修学旅行の積立" }],
    procedures: [{ text: "高校の出願" }],
    documents: [{ text: "進路希望調査、三者面談の案内" }],
    sharing: [{ text: "志望校と費用の話し合い" }, { text: "部活や塾の送り迎え" }]
  },
  {
    id: "high-school",
    label: "高校生",
    theme: "進路・大学の準備",
    start: 16,
    end: 19,
    money: [{ text: "授業料、通学定期、教材" }, { text: "大学の受験料と入学金" }],
    procedures: [{ text: "授業料支援の申請" }, { text: "奨学金の予約申込" }],
    documents: [{ text: "進路面談、模試の案内" }],
    sharing: [{ text: "進学先と、お金をだれがどう出すか" }]
  }
];

export function stageAt(index: number): RoadmapStage | null {
  return roadmapStages.find((stage) => index >= stage.start && index < stage.end) ?? null;
}

export function visibleItems(items: StageItem[], dualIncome: boolean): StageItem[] {
  return items.filter((item) => dualIncome || !item.dualIncomeOnly);
}

export const talkTopics: { id: string; text: string; dualIncomeOnly?: boolean }[] = [
  { id: "leave", text: "育休はだれが何か月とる？" },
  { id: "pickup", text: "急な呼び出しはどちらが行く？", dualIncomeOnly: true },
  { id: "grade1", text: "小1の朝と放課後はどう分ける？" },
  { id: "school", text: "中学・高校は公立？私立？" },
  { id: "saving", text: "山の年に向けて、毎月いくら貯める？" }
];
