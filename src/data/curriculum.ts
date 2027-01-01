import type {
  DifficultyLevel,
  GradeLevel,
  QuestionField,
  QuestionType,
  ScienceField,
} from '../types';

export interface CurriculumUnit {
  id: string;
  grade: '1' | '2' | '3';
  field: QuestionField;
  name: string;
  keywords: string;
}

export const GRADE_OPTIONS: { value: GradeLevel; label: string; short: string }[] = [
  { value: '1', label: '中学1年', short: '中1' },
  { value: '2', label: '中学2年', short: '中2' },
  { value: '3', label: '中学3年', short: '中3' },
  { value: 'all', label: '全学年（総復習）', short: '全学年' },
];

export const FIELD_META: Record<
  QuestionField,
  { label: string; short: string; colorClass: string; textClass: string; dotColor: string }
> = {
  physics: {
    label: '物理',
    short: '物理',
    colorClass: 'bg-[#0369A1]',
    textClass: 'text-[#0369A1]',
    dotColor: '#0369A1',
  },
  chemistry: {
    label: '化学',
    short: '化学',
    colorClass: 'bg-[#0F766E]',
    textClass: 'text-[#0F766E]',
    dotColor: '#0F766E',
  },
  biology: {
    label: '生物',
    short: '生物',
    colorClass: 'bg-[#15803D]',
    textClass: 'text-[#15803D]',
    dotColor: '#15803D',
  },
  earth: {
    label: '地学',
    short: '地学',
    colorClass: 'bg-[#B45309]',
    textClass: 'text-[#B45309]',
    dotColor: '#B45309',
  },
};

export const FIELD_OPTIONS: { value: ScienceField; label: string }[] = [
  { value: 'all', label: '全分野' },
  { value: 'physics', label: '物理' },
  { value: 'chemistry', label: '化学' },
  { value: 'biology', label: '生物' },
  { value: 'earth', label: '地学' },
];

export const DIFFICULTY_OPTIONS: { value: DifficultyLevel; label: string; note: string }[] = [
  { value: 'basic', label: '基礎', note: '用語・基本確認' },
  { value: 'standard', label: '標準', note: '定期テスト対策' },
  { value: 'advanced', label: '応用', note: '高校入試レベル' },
];

export const EXAM_PURPOSE_OPTIONS: {
  value: 'regular_exam' | 'retest_followup' | 'proficiency_test' | 'entrance_exam';
  label: string;
  note: string;
  defaultDifficulty: DifficultyLevel;
}[] = [
  {
    value: 'regular_exam',
    label: '定期テスト対策',
    note: '範囲定着・得点力',
    defaultDifficulty: 'standard',
  },
  {
    value: 'retest_followup',
    label: '再テストフォロー',
    note: '基礎確認・やり直し',
    defaultDifficulty: 'basic',
  },
  {
    value: 'proficiency_test',
    label: '実力テスト対策',
    note: '横断思考・データ読解',
    defaultDifficulty: 'standard',
  },
  {
    value: 'entrance_exam',
    label: '入試対策',
    note: '学年横断・分野融合',
    defaultDifficulty: 'advanced',
  },
];

export const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string; short: string }[] = [
  { value: 'multiple_choice', label: '選択問題（4択）', short: '4択' },
  { value: 'short_answer', label: '一問一答・語句', short: '一問一答' },
  { value: 'calculation', label: '計算問題', short: '計算' },
  { value: 'descriptive', label: '思考・記述問題', short: '記述' },
];

export const QUESTION_COUNT_OPTIONS = [3, 5, 8, 10, 12, 15];

export const SECTION_COUNT_OPTIONS = [1, 2, 3, 4];

export const SUB_QUESTION_COUNT_OPTIONS = [2, 3, 4, 5];

export interface OrderPresetOption {
  value: string;
  label: string;
  instruction: string;
}

export const ORDER_PRESET_OPTIONS: OrderPresetOption[] = [
  {
    value: '',
    label: '指定なし（バランス重視）',
    instruction: '',
  },
  {
    value: 'calc_heavy',
    label: '計算問題を多めに',
    instruction: '割合・公式・単位換算を使う計算問題を全体の半分以上含め、途中式が丁寧にわかる解説にしてください。',
  },
  {
    value: 'desc_heavy',
    label: '記述・考察問題を多めに',
    instruction: '「なぜ〜か」「どのような変化が起こるか」を自分の言葉で説明させる思考・記述問題を多めにしてください。',
  },
  {
    value: 'term_heavy',
    label: '用語・一問一答を多めに',
    instruction: '教科書の太字レベルの重要語句を確実に定着させる一問一答・語句確認問題を中心にしてください。',
  },
  {
    value: 'choice_heavy',
    label: '選択問題（4択）中心でテンポよく',
    instruction: '採点しやすく短時間で取り組める4択問題を中心に出題してください。',
  },
  {
    value: 'table_analysis',
    label: '実験データ・表の読み取り重視',
    instruction: '実験結果や観測記録の表（tableData）を積極的に用い、データから規則性を読み取って答える問題にしてください。',
  },
  {
    value: 'mistake_check',
    label: '定期テストで間違いやすいひっかけ対策',
    instruction: '単位の変換・名称の混同・実験操作の注意点など、中学生がテストで落としやすいポイントを問う問題を含めてください。',
  },
  {
    value: 'entrance_exam',
    label: '高校入試の複合問題・実践レベル',
    instruction: '基礎確認の小問から始まり、後半は考察・計算の応用問題につながる実践的な構成にしてください。',
  },
  {
    value: 'formula_focus',
    label: '化学式・化学反応式・イオン式を重視',
    instruction: '化学式・化学反応式・電離式などを書かせたり判断させたりする問題を重点的に含めてください。',
  },
];

export const SWAP_ACTION_OPTIONS: { value: string; label: string }[] = [
  { value: 'similar', label: '類題にする（数値・条件を変更）' },
  { value: 'replace', label: '別の問題に差し替える' },
  { value: 'to_descriptive', label: '記述問題に変える' },
  { value: 'to_calculation', label: '計算問題に変える' },
  { value: 'to_multiple_choice', label: '4択問題に変える' },
  { value: 'to_short_answer', label: '一問一答に変える' },
  { value: 'easier', label: '少し易しくする' },
  { value: 'harder', label: '少し難しくする' },
];

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  // 中学1年 - 物理
  {
    id: '1-phy-light',
    grade: '1',
    field: 'physics',
    name: '光の世界',
    keywords: '反射・屈折・全反射・凸レンズ・実像と虚像',
  },
  {
    id: '1-phy-sound',
    grade: '1',
    field: 'physics',
    name: '音の世界',
    keywords: '振幅と大きさ・振動数と高さ・音の速さ',
  },
  {
    id: '1-phy-force',
    grade: '1',
    field: 'physics',
    name: '力のはたらき',
    keywords: 'ばねとフックの法則・重力と質量・圧力',
  },
  // 中学1年 - 化学
  {
    id: '1-che-matter',
    grade: '1',
    field: 'chemistry',
    name: '身のまわりの物質と密度',
    keywords: '有機物・無機物・金属・密度の計算',
  },
  {
    id: '1-che-gas',
    grade: '1',
    field: 'chemistry',
    name: '気体の性質と発生',
    keywords: '酸素・二酸化炭素・水素・アンモニア・水上置換',
  },
  {
    id: '1-che-solution',
    grade: '1',
    field: 'chemistry',
    name: '水溶液の性質と状態変化',
    keywords: '質量パーセント濃度・溶解度と再結晶・融点・沸点・蒸留',
  },
  // 中学1年 - 生物
  {
    id: '1-bio-classify',
    grade: '1',
    field: 'biology',
    name: '植物の観察と分類',
    keywords: '顕微鏡・種子植物・裸子植物・シダ・コケ',
  },
  {
    id: '1-bio-structure',
    grade: '1',
    field: 'biology',
    name: '植物の体のつくりとはたらき',
    keywords: '光合成・呼吸・蒸散・道管と師管・葉の断面',
  },
  // 中学1年 - 地学
  {
    id: '1-ear-volcano',
    grade: '1',
    field: 'earth',
    name: '火山と火成岩',
    keywords: 'マグマの性質・火山灰・火山岩と深成岩・鉱物',
  },
  {
    id: '1-ear-quake',
    grade: '1',
    field: 'earth',
    name: '地震の伝わり方',
    keywords: 'P波とS波・初期微動継続時間・震度とマグニチュード',
  },
  {
    id: '1-ear-strata',
    grade: '1',
    field: 'earth',
    name: '地層と堆積岩・化石',
    keywords: '風化・侵食・堆積・示相化石と示準化石・断層と褶曲',
  },

  // 中学2年 - 物理
  {
    id: '2-phy-circuit',
    grade: '2',
    field: 'physics',
    name: '電流と電圧・オームの法則',
    keywords: '直列回路・並列回路・抵抗の計算・電圧計と電流計',
  },
  {
    id: '2-phy-power',
    grade: '2',
    field: 'physics',
    name: '電力と熱量・静電気',
    keywords: '電力(W)・電力量・ジュール(J)・水温上昇',
  },
  {
    id: '2-phy-magnet',
    grade: '2',
    field: 'physics',
    name: '電流と磁界',
    keywords: '右ねじの法則・フレミング・電磁誘導・誘導電流',
  },
  // 中学2年 - 化学
  {
    id: '2-che-atoms',
    grade: '2',
    field: 'chemistry',
    name: '原子・分子と化学反応式',
    keywords: '水の電気分解・熱分解・化学式・係数の合わせ方',
  },
  {
    id: '2-che-redox',
    grade: '2',
    field: 'chemistry',
    name: '酸化と還元・発熱と吸熱',
    keywords: '酸化銅の還元・燃焼・化学変化と温度変化',
  },
  {
    id: '2-che-mass',
    grade: '2',
    field: 'chemistry',
    name: '化学変化と物質の質量',
    keywords: '質量保存の法則・定比例の法則・銅とマグネシウムの酸化',
  },
  // 中学2年 - 生物
  {
    id: '2-bio-digest',
    grade: '2',
    field: 'biology',
    name: '細胞と消化・吸収',
    keywords: '植物細胞と動物細胞・消化酵素・柔毛・肝臓',
  },
  {
    id: '2-bio-circulate',
    grade: '2',
    field: 'biology',
    name: '血液の循環と呼吸・排出',
    keywords: '心臓と動脈・静脈・肺胞・じん臓と尿素',
  },
  {
    id: '2-bio-nerve',
    grade: '2',
    field: 'biology',
    name: '刺激と反応・動物の分類',
    keywords: '感覚器官・反射・せきつい動物と無せきつい動物',
  },
  // 中学2年 - 地学
  {
    id: '2-ear-humidity',
    grade: '2',
    field: 'earth',
    name: '気象観測と湿度・露点',
    keywords: '飽和水蒸気量・湿度計算・乾湿計・雲のでき方',
  },
  {
    id: '2-ear-weather',
    grade: '2',
    field: 'earth',
    name: '気圧・前線と日本の天気',
    keywords: '高気圧と低気圧・温暖前線・寒冷前線・季節風と気団',
  },

  // 中学3年 - 物理
  {
    id: '3-phy-force',
    grade: '3',
    field: 'physics',
    name: '力のつり合い・水圧と浮力',
    keywords: '合力と分解・アルキメデスの原理・力の平行四辺形',
  },
  {
    id: '3-phy-motion',
    grade: '3',
    field: 'physics',
    name: '運動の記録と慣性の法則',
    keywords: '記録タイマー・平均と瞬間の速さ・等速直線運動・作用反作用',
  },
  {
    id: '3-phy-energy',
    grade: '3',
    field: 'physics',
    name: '仕事と力学的エネルギー',
    keywords: '仕事(J)・仕事率(W)・てこ・動滑車・位置と運動エネルギー',
  },
  // 中学3年 - 化学
  {
    id: '3-che-ion',
    grade: '3',
    field: 'chemistry',
    name: '水溶液とイオン',
    keywords: '電解質と非電解質・電離式・塩化銅の電気分解',
  },
  {
    id: '3-che-battery',
    grade: '3',
    field: 'chemistry',
    name: '化学変化と電池',
    keywords: 'イオン化傾向・ダニエル電池・燃料電池',
  },
  {
    id: '3-che-acid',
    grade: '3',
    field: 'chemistry',
    name: '酸・アルカリと中和反応',
    keywords: 'pH・指示薬・水素イオンと水酸化物イオン・塩の生成',
  },
  // 中学3年 - 生物
  {
    id: '3-bio-genetics',
    grade: '3',
    field: 'biology',
    name: '細胞分裂と生殖・遺伝',
    keywords: '体細胞分裂・減数分裂・顕性と潜性・分離の法則',
  },
  {
    id: '3-bio-ecology',
    grade: '3',
    field: 'biology',
    name: '進化と自然界のつり合い',
    keywords: '相同器官・食物連鎖・生産者・消費者・分解者',
  },
  // 中学3年 - 地学
  {
    id: '3-ear-sky',
    grade: '3',
    field: 'earth',
    name: '地球の運動と天体の動き',
    keywords: '日周運動・年周運動・南中高度・季節の変化',
  },
  {
    id: '3-ear-moon',
    grade: '3',
    field: 'earth',
    name: '月と金星の見え方・宇宙',
    keywords: '月の満ち欠け・日食と月食・金星の満ち欠け・太陽系と銀河',
  },
  {
    id: '3-ear-disaster',
    grade: '3',
    field: 'earth',
    name: '自然の恵みと環境保全',
    keywords: '再生可能エネルギー・温室効果・生態系への影響',
  },
];

export interface QuickPreset {
  id: string;
  title: string;
  subtitle: string;
  grade: GradeLevel;
  field: ScienceField;
  units: string[];
  difficulty: DifficultyLevel;
  questionCount: number;
  questionTypes: QuestionType[];
  customFocus: string;
}

export const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'preset-g1-light-force',
    title: '中1 定期テスト対策：光・音・力',
    subtitle: '中1 · 物理 · 標準 · 5問',
    grade: '1',
    field: 'physics',
    units: ['光の世界', '音の世界', '力のはたらき'],
    difficulty: 'standard',
    questionCount: 5,
    questionTypes: ['multiple_choice', 'short_answer', 'calculation'],
    customFocus: '凸レンズの像のでき方やフックの法則の計算を含めてください。',
  },
  {
    id: 'preset-g2-chem-mass',
    title: '中2 実験データ攻略：化学反応と質量',
    subtitle: '中2 · 化学 · 標準 · 5問',
    grade: '2',
    field: 'chemistry',
    units: ['原子・分子と化学反応式', '化学変化と物質の質量'],
    difficulty: 'standard',
    questionCount: 5,
    questionTypes: ['short_answer', 'calculation', 'descriptive'],
    customFocus: '銅やマグネシウムの酸化の実験表を用いた質量計算問題を1問以上入れてください。',
  },
  {
    id: 'preset-g2-weather',
    title: '中2 基礎固め：湿度・前線と天気',
    subtitle: '中2 · 地学 · 基礎 · 5問',
    grade: '2',
    field: 'earth',
    units: ['気象観測と湿度・露点', '気圧・前線と日本の天気'],
    difficulty: 'basic',
    questionCount: 5,
    questionTypes: ['multiple_choice', 'short_answer', 'calculation'],
    customFocus: '飽和水蒸気量の表を使った湿度の基本計算と前線の特徴を出題してください。',
  },
  {
    id: 'preset-g3-exam',
    title: '中3 高校入試演習：イオンと天体',
    subtitle: '中3 · 化学・地学 · 応用 · 8問',
    grade: '3',
    field: 'all',
    units: ['酸・アルカリと中和反応', '地球の運動と天体の動き', '月と金星の見え方・宇宙'],
    difficulty: 'advanced',
    questionCount: 8,
    questionTypes: ['multiple_choice', 'calculation', 'descriptive'],
    customFocus: 'イオンの中和反応と、南中高度や月の満ち欠けを組み合わせた入試レベルの問題にしてください。',
  },
];

export function formatGradeLabel(grade: GradeLevel): string {
  return GRADE_OPTIONS.find((g) => g.value === grade)?.short ?? '全学年';
}

export function formatFieldLabel(field: ScienceField): string {
  return FIELD_OPTIONS.find((f) => f.value === field)?.label ?? '全分野';
}

export function formatDifficultyLabel(difficulty: DifficultyLevel): string {
  return DIFFICULTY_OPTIONS.find((d) => d.value === difficulty)?.label ?? '標準';
}

export function formatPurposeLabel(purpose: string | undefined): string {
  return EXAM_PURPOSE_OPTIONS.find((p) => p.value === purpose)?.label ?? '';
}

export function formatQuestionTypeShort(type: QuestionType): string {
  return QUESTION_TYPE_OPTIONS.find((t) => t.value === type)?.short ?? type;
}
