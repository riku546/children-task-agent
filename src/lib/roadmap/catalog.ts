export type RoadmapStageId = "pregnancy" | "age_0" | "age_1_2" | "preschool_prep" | "elementary_1";

export type LifeStage = "pre_marriage" | "pregnant" | "has_children";

export type StageRelation = "past" | "current" | "future";

export type PillarKey = "money" | "procedures" | "documents" | "sharing";

export type PreviewOwner = "ママ" | "パパ" | "ふたり";

export type PreviewBurdenItem = {
  id: string;
  label: string;
  weight: number;
  defaultOwner: PreviewOwner;
};

export type StagePreviewData = {
  estimatedCostManYen: number;
  costSummary: string;
  costBreakdown: string[];
  burdenItems: PreviewBurdenItem[];
};

export type RoadmapPillar = {
  key: PillarKey;
  label: string;
  headline: string;
  items: string[];
};

export type RoadmapStage = {
  id: RoadmapStageId;
  order: number;
  title: string;
  shortLabel: string;
  summary: string;
  burdenLevel: 1 | 2 | 3 | 4 | 5;
  isPeak: boolean;
  pillars: RoadmapPillar[];
  preview: StagePreviewData;
};

export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    id: "pregnancy",
    order: 0,
    title: "妊娠・出産",
    shortLabel: "妊娠・出産",
    summary: "母子手帳の取得から産休・育休、出産後の各種給付・届出まで集中する時期。",
    burdenLevel: 3,
    isPeak: false,
    pillars: [
      {
        key: "money",
        label: "お金",
        headline: "出産育児一時金・医療費控除",
        items: [
          "妊婦健診の助成券を確認（自治体窓口）",
          "出産育児一時金の直接支払制度の手続き",
          "産休・育休中の給与と育児休業給付金の確認"
        ]
      },
      {
        key: "procedures",
        label: "手続き",
        headline: "母子手帳・出生届・児童手当",
        items: [
          "母子健康手帳の交付を受ける",
          "出生後14日以内に出生届を提出",
          "児童手当・子どもの健康保険・乳幼児医療証を申請"
        ]
      },
      {
        key: "documents",
        label: "届く書類",
        headline: "健診案内・産院の入院書類",
        items: [
          "自治体からの妊婦健診受診票・母親学級案内",
          "産院の入院申込書・バースプラン提出",
          "勤務先への産前産後休業・育児休業申出書"
        ]
      },
      {
        key: "sharing",
        label: "分担",
        headline: "産後1か月の家事・届出を分担",
        items: [
          "出生届・健康保険など産後すぐの役所手続きはパートナー主導に",
          "退院後の買い出し・食事・洗濯のルールを事前に決める",
          "陣痛〜入院時の連絡先・上の子やペットの預け先を共有"
        ]
      }
    ],
    preview: {
      estimatedCostManYen: 25,
      costSummary: "約25万円（一時金差額・ベビー準備品）",
      costBreakdown: [
        "出産費用の自己負担差額・妊婦健診の追加費用",
        "チャイルドシート・ベビーカー・ベビーベッド等",
        "入院準備・産後ケア用品"
      ],
      burdenItems: [
        { id: "preg_1", label: "妊婦健診の通院・書類管理", weight: 3, defaultOwner: "ママ" },
        {
          id: "preg_2",
          label: "産院・入院書類とバースプラン準備",
          weight: 2,
          defaultOwner: "ママ"
        },
        {
          id: "preg_3",
          label: "出生届・児童手当・健康保険の役所手続き",
          weight: 3,
          defaultOwner: "パパ"
        },
        { id: "preg_4", label: "産後1か月の買い出し・食事・洗濯", weight: 4, defaultOwner: "ママ" }
      ]
    }
  },
  {
    id: "age_0",
    order: 1,
    title: "0歳",
    shortLabel: "0歳",
    summary: "予防接種ラッシュと乳児健診が続き、生活リズムの変化が大きい時期。",
    burdenLevel: 3,
    isPeak: false,
    pillars: [
      {
        key: "money",
        label: "お金",
        headline: "おむつ・ミルク・ベビー用品",
        items: [
          "乳幼児医療証の活用で通院費を把握",
          "児童手当の振込口座・貯蓄方針を夫婦で共有",
          "自治体の出産・子育て応援給付金の申請確認"
        ]
      },
      {
        key: "procedures",
        label: "手続き",
        headline: "予防接種スケジュール・健診",
        items: [
          "生後2か月から始まる定期予防接種の予約",
          "3〜4か月健診・6〜7か月健診・9〜10か月健診",
          "育休延長や復職に向けたスケジュール確認"
        ]
      },
      {
        key: "documents",
        label: "届く書類",
        headline: "予防接種予診票・健診通知",
        items: [
          "自治体から届く予防接種予診票の束（紛失注意）",
          "乳幼児健康診査のお知らせと問診票",
          "翌年度4月入園に向けた保育園募集要項（秋頃）"
        ]
      },
      {
        key: "sharing",
        label: "分担",
        headline: "夜間対応と健診・通院の分担",
        items: [
          "予防接種の予約管理・予診票記入の担当を決める",
          "夜間ミルク・寝かしつけの交代ルールを決める",
          "かかりつけ小児科・休日診療所の情報を共有"
        ]
      }
    ],
    preview: {
      estimatedCostManYen: 30,
      costSummary: "約30万円／年（おむつ・ミルク・衣類）",
      costBreakdown: [
        "おむつ・おしりふき・ミルク・離乳食",
        "季節ごとのベビー服・寝具の買い替え",
        "おもちゃ・絵本・安全対策グッズ"
      ],
      burdenItems: [
        {
          id: "age0_1",
          label: "予防接種の予約・予診票記入・通院",
          weight: 3,
          defaultOwner: "ママ"
        },
        { id: "age0_2", label: "乳児健診の問診票記入・付き添い", weight: 2, defaultOwner: "ママ" },
        { id: "age0_3", label: "夜間ミルク・寝かしつけ", weight: 4, defaultOwner: "ママ" },
        {
          id: "age0_4",
          label: "おむつ・日用品の在庫管理と買い出し",
          weight: 2,
          defaultOwner: "パパ"
        }
      ]
    }
  },
  {
    id: "age_1_2",
    order: 2,
    title: "1〜2歳 保活",
    shortLabel: "1〜2歳 保活",
    summary: "保育園の見学・点数確認・申込締切と職場復帰が重なる山場。",
    burdenLevel: 4,
    isPeak: false,
    pillars: [
      {
        key: "money",
        label: "お金",
        headline: "保育料・延長保育料の試算",
        items: [
          "住民税額に応じた保育料の目安を確認",
          "認可外・一時預かりを使う場合の費用感を把握",
          "復職後の時短勤務による収入変化を試算"
        ]
      },
      {
        key: "procedures",
        label: "手続き",
        headline: "園見学・就労証明書・入園申込",
        items: [
          "夏〜秋にかけて複数園の見学予約・実施",
          "勤務先へ就労証明書の発行依頼（締切1か月前目安）",
          "自治体の入園申込書提出（10〜11月締切が多い）"
        ]
      },
      {
        key: "documents",
        label: "届く書類",
        headline: "入園のしおり・選考結果通知",
        items: [
          "自治体の保育施設利用案内（毎年秋に更新）",
          "就労証明書・復職証明書フォーマット",
          "1〜2月頃の入園内定通知・不承諾通知"
        ]
      },
      {
        key: "sharing",
        label: "分担",
        headline: "園見学の分担と送迎シミュレーション",
        items: [
          "希望園リストと通園ルートを夫婦で一緒に確認",
          "双方の勤務先に就労証明書を依頼する期限管理",
          "復職後の朝送り・夕迎えの基本担当を決める"
        ]
      }
    ],
    preview: {
      estimatedCostManYen: 45,
      costSummary: "約45万円／年（保育料・一時預かり等）",
      costBreakdown: [
        "認可保育園の保育料（0〜2歳児クラス・所得連動）",
        "延長保育料・病児保育や一時預かりの利用費",
        "通園用電動自転車などの移動手段"
      ],
      burdenItems: [
        { id: "age12_1", label: "希望園のリストアップ・見学予約", weight: 3, defaultOwner: "ママ" },
        { id: "age12_2", label: "園見学への参加・メモ整理", weight: 3, defaultOwner: "ママ" },
        {
          id: "age12_3",
          label: "就労証明書の依頼・入園申込書の作成",
          weight: 3,
          defaultOwner: "パパ"
        },
        {
          id: "age12_4",
          label: "復職後の朝送り・夕迎えのシフト調整",
          weight: 3,
          defaultOwner: "ママ"
        }
      ]
    }
  },
  {
    id: "preschool_prep",
    order: 3,
    title: "入園準備",
    shortLabel: "入園準備",
    summary: "2月の説明会から4月の慣らし保育まで、大量の持ち物準備と名前付けが発生。",
    burdenLevel: 4,
    isPeak: false,
    pillars: [
      {
        key: "money",
        label: "お金",
        headline: "通園バッグ・布団・衣類一式",
        items: [
          "お昼寝布団・コットカバー・着替え一式の購入",
          "制服・体操服・上履き・通園リュックの費用",
          "お名前シール・お名前スタンプなどの時短グッズ"
        ]
      },
      {
        key: "procedures",
        label: "手続き",
        headline: "入園説明会・健康診断・慣らし保育",
        items: [
          "入園前健康診断の受診・結果書類の提出",
          "口座振替依頼書（給食費・延長保育料）の提出",
          "4月の慣らし保育期間の有給・在宅勤務調整"
        ]
      },
      {
        key: "documents",
        label: "届く書類",
        headline: "入園のしおり・持ち物リスト",
        items: [
          "入園説明会の案内と大量の提出書類（家庭調査票・緊急連絡カード）",
          "クラス別の細かい持ち物・サイズ指定プリント",
          "アレルギー調査票・与薬依頼書（必要な場合）"
        ]
      },
      {
        key: "sharing",
        label: "分担",
        headline: "買い出し・名前付け・慣らし保育",
        items: [
          "「買う」「縫う・記名する」「書類を書く」をリスト化して分担",
          "慣らし保育の最初の2週間、どちらがいつ早退・迎えに行くか調整",
          "毎日の連絡帳・着替え補充の担当ルーティンを決める"
        ]
      }
    ],
    preview: {
      estimatedCostManYen: 65,
      costSummary: "約65万円（保育料＋入園グッズ一式）",
      costBreakdown: [
        "お昼寝布団・通園バッグ・制服・着替え一式（約8〜12万円）",
        "お名前シール・スタンプ等の準備グッズ",
        "年間の保育料・給食費・延長保育料"
      ],
      burdenItems: [
        {
          id: "pre_1",
          label: "入園説明会への参加・大量の提出書類記入",
          weight: 3,
          defaultOwner: "ママ"
        },
        { id: "pre_2", label: "持ち物一式の買い出し・サイズ確認", weight: 3, defaultOwner: "ママ" },
        { id: "pre_3", label: "すべての衣類・グッズへの名前付け", weight: 3, defaultOwner: "ママ" },
        {
          id: "pre_4",
          label: "4月の慣らし保育期間の早退・お迎え調整",
          weight: 3,
          defaultOwner: "パパ"
        }
      ]
    }
  },
  {
    id: "elementary_1",
    order: 4,
    title: "小1の壁",
    shortLabel: "小1の壁",
    summary: "学童申込・入学説明会・大量の学用品準備に加え、登校や帰宅時間が大きく変わる最大の山。",
    burdenLevel: 5,
    isPeak: true,
    pillars: [
      {
        key: "money",
        label: "お金",
        headline: "学用品・学童保育・ランドセル",
        items: [
          "学童保育の月額利用料・おやつ代を確認",
          "上履き・体操服・鍵盤ハーモニカ・算数セット等の学用品",
          "GPS見守り端末・キッズ携帯などの初期費用・月額"
        ]
      },
      {
        key: "procedures",
        label: "手続き",
        headline: "学童の申込・就学時健診・入学式",
        items: [
          "秋：就学時健康診断の受診",
          "冬：学童保育（放課後児童クラブ）の申込と就労証明書提出",
          "4月：入学式・保護者会・PTA委員決め・引き渡し訓練"
        ]
      },
      {
        key: "documents",
        label: "届く書類",
        headline: "入学説明会の案内・大量のプリント",
        items: [
          "入学説明会のお知らせと持ち物リスト（上履き・雑巾・袋類のサイズ指定）",
          "保健調査票・心臓検診問診票・通学路確認地図",
          "毎日の音読カード・宿題チェック・連絡袋プリント"
        ]
      },
      {
        key: "sharing",
        label: "分担",
        headline: "平日の送迎・朝の送り出し・宿題確認",
        items: [
          "保育園より遅い登校時間（朝8時前後）と自分の出社時刻の調整",
          "学童のお迎え時間（18時台）と習い事送迎の分担",
          "算数セットなど細かい部品への名前シール貼り・袋準備の分担"
        ]
      }
    ],
    preview: {
      estimatedCostManYen: 55,
      costSummary: "約55万円（学用品・ランドセル・学童・習い事）",
      costBreakdown: [
        "ランドセル・学習机・上履き・体操服・算数セット（約15〜20万円）",
        "学童保育の月額利用料・長期休みの昼食代",
        "見守りGPS・放課後の習い事費用"
      ],
      burdenItems: [
        {
          id: "e1_1",
          label: "入学説明会の参加・提出書類と持ち物確認",
          weight: 3,
          defaultOwner: "ママ"
        },
        { id: "e1_2", label: "学童保育の申込・就労証明書の準備", weight: 2, defaultOwner: "パパ" },
        {
          id: "e1_3",
          label: "学用品の買い出し・算数セット等の名前付け",
          weight: 3,
          defaultOwner: "ママ"
        },
        {
          id: "e1_4",
          label: "平日の朝の送り出し・学童お迎え・宿題確認",
          weight: 4,
          defaultOwner: "ママ"
        }
      ]
    }
  }
];

export const STAGE_IDS: RoadmapStageId[] = ROADMAP_STAGES.map((stage) => stage.id);

export function isRoadmapStageId(value: string | null | undefined): value is RoadmapStageId {
  return Boolean(value && STAGE_IDS.includes(value as RoadmapStageId));
}

export function getRoadmapStage(stageId: string | null | undefined): RoadmapStage | undefined {
  if (!stageId) return undefined;
  return ROADMAP_STAGES.find((stage) => stage.id === stageId);
}

export function resolveCurrentStage(
  lifeStage: LifeStage,
  explicitChildStage?: RoadmapStageId | null
): RoadmapStageId {
  if (lifeStage === "pre_marriage" || lifeStage === "pregnant") {
    return "pregnancy";
  }
  if (explicitChildStage && isRoadmapStageId(explicitChildStage)) {
    return explicitChildStage;
  }
  return "age_0";
}

export function getStageRelation(
  stageId: RoadmapStageId,
  currentStageId: RoadmapStageId
): StageRelation {
  const target = getRoadmapStage(stageId);
  const current = getRoadmapStage(currentStageId);
  if (!target || !current) return "future";
  if (target.order < current.order) return "past";
  if (target.order === current.order) return "current";
  return "future";
}

export function inferRoadmapStageFromText(
  text: string,
  fallbackStageId: RoadmapStageId = "age_0"
): RoadmapStageId {
  const normalized = text.trim();
  if (!normalized) return fallbackStageId;

  if (/妊娠|妊婦|出産|母子手帳|産休|育休|出生届|産院/.test(normalized)) {
    return "pregnancy";
  }
  if (/小1|小１|小学校|入学|学童|ランドセル|算数セット|上履き|校帽|通学路/.test(normalized)) {
    return "elementary_1";
  }
  if (/入園|慣らし保育|お名前シール|通園バッグ|スモック|布団|給食袋|連絡帳/.test(normalized)) {
    return "preschool_prep";
  }
  if (/保活|園見学|認可|就労証明書|入園申込|保育施設|内定/.test(normalized)) {
    return "age_1_2";
  }
  if (/予防接種|予診票|乳児|健診|離乳食|お宮参り|0歳/.test(normalized)) {
    return "age_0";
  }

  return fallbackStageId;
}

export function computeBurdenRatio(
  stage: RoadmapStage,
  overrides?: Record<string, PreviewOwner>
): { mamaPercent: number; papaPercent: number } {
  let mamaWeight = 0;
  let papaWeight = 0;

  for (const item of stage.preview.burdenItems) {
    const owner = overrides?.[item.id] ?? item.defaultOwner;
    if (owner === "ママ") {
      mamaWeight += item.weight;
    } else if (owner === "パパ") {
      papaWeight += item.weight;
    } else {
      mamaWeight += item.weight / 2;
      papaWeight += item.weight / 2;
    }
  }

  const total = mamaWeight + papaWeight;
  if (total === 0) return { mamaPercent: 50, papaPercent: 50 };
  const mamaPercent = Math.round((mamaWeight / total) * 100);
  return { mamaPercent, papaPercent: 100 - mamaPercent };
}
