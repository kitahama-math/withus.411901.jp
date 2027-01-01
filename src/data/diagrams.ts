import type { DiagramData, QuestionField } from '../types';

export interface DiagramPresetMeta {
  id: string;
  label: string;
  field: QuestionField;
  defaultCaption: string;
  defaultWidthPercent: number;
}

export const DIAGRAM_PRESETS: DiagramPresetMeta[] = [
  // Physics
  {
    id: 'lens_experiment',
    label: '凸レンズの実験装置',
    field: 'physics',
    defaultCaption: '図 凸レンズと物体・スクリーンの配置',
    defaultWidthPercent: 86,
  },
  {
    id: 'spring_hooke',
    label: 'ばねとおもりの実験',
    field: 'physics',
    defaultCaption: '図 ばねののびを調べる実験',
    defaultWidthPercent: 60,
  },
  {
    id: 'ohms_circuit',
    label: 'オームの法則の回路図',
    field: 'physics',
    defaultCaption: '図 電圧と電流を調べる回路図',
    defaultWidthPercent: 72,
  },
  {
    id: 'movable_pulley',
    label: '動滑車の模式図',
    field: 'physics',
    defaultCaption: '図 動滑車を使って物体を引き上げるようす',
    defaultWidthPercent: 56,
  },
  {
    id: 'magnetic_field',
    label: '棒磁石と磁界',
    field: 'physics',
    defaultCaption: '図 棒磁石のまわりの磁力線',
    defaultWidthPercent: 68,
  },
  // Chemistry
  {
    id: 'density_measure',
    label: 'メスシリンダーと電子てんびん',
    field: 'chemistry',
    defaultCaption: '図 質量と体積の測定方法',
    defaultWidthPercent: 76,
  },
  {
    id: 'solubility_curve',
    label: '硝酸カリウムの溶解度曲線',
    field: 'chemistry',
    defaultCaption: '図 硝酸カリウムの溶解度曲線',
    defaultWidthPercent: 74,
  },
  {
    id: 'oxidation_heating',
    label: '金属粉末の加熱装置',
    field: 'chemistry',
    defaultCaption: '図 ステンレス皿を使った加熱実験',
    defaultWidthPercent: 62,
  },
  {
    id: 'neutralization_beaker',
    label: '中和反応の実験（ビーカーとピペット）',
    field: 'chemistry',
    defaultCaption: '図 塩酸に水酸化ナトリウム水溶液を加える実験',
    defaultWidthPercent: 60,
  },
  {
    id: 'gas_collection',
    label: '水上置換法の装置',
    field: 'chemistry',
    defaultCaption: '図 気体の発生と水上置換法',
    defaultWidthPercent: 78,
  },
  // Biology
  {
    id: 'btb_test_tubes',
    label: 'BTB溶液とオオカナダモの試験管',
    field: 'biology',
    defaultCaption: '図 試験管 A〜D の実験条件',
    defaultWidthPercent: 80,
  },
  {
    id: 'digestive_tubes',
    label: 'だ液の対照実験（試験管・湯）',
    field: 'biology',
    defaultCaption: '図 だ液のはたらきを調べる対照実験',
    defaultWidthPercent: 76,
  },
  {
    id: 'mendel_cross',
    label: 'エンドウの遺伝の模式図',
    field: 'biology',
    defaultCaption: '図 種子の形の伝わり方（親→子→孫）',
    defaultWidthPercent: 82,
  },
  // Earth
  {
    id: 'seismic_waves',
    label: '地震計の記録（P波・S波）',
    field: 'earth',
    defaultCaption: '図 地震計のゆれの記録の模式図',
    defaultWidthPercent: 84,
  },
  {
    id: 'humidity_curve',
    label: '飽和水蒸気量の曲線グラフ',
    field: 'earth',
    defaultCaption: '図 気温と飽和水蒸気量の関係',
    defaultWidthPercent: 76,
  },
  {
    id: 'celestial_sphere',
    label: '透明半球と太陽の通り道',
    field: 'earth',
    defaultCaption: '図 季節による太陽の通り道（北緯35°）',
    defaultWidthPercent: 70,
  },
  {
    id: 'weather_front',
    label: '前線の断面図（寒冷・温暖）',
    field: 'earth',
    defaultCaption: '図 寒冷前線と温暖前線の断面模式図',
    defaultWidthPercent: 84,
  },
  {
    id: 'moon_phases',
    label: '月と地球・太陽の位置関係',
    field: 'earth',
    defaultCaption: '図 太陽・地球・月の位置関係（北極側から）',
    defaultWidthPercent: 68,
  },
  // Cross-curricular (Entrance Exam)
  {
    id: 'carbon_cycle',
    label: '炭素の循環と温暖化（分野横断）',
    field: 'earth',
    defaultCaption: '図 自然界における炭素の循環と人間の活動',
    defaultWidthPercent: 84,
  },
  {
    id: 'hydro_energy',
    label: '水の循環とダム発電（分野横断）',
    field: 'physics',
    defaultCaption: '図 ダムを使った水力発電とエネルギーの変換',
    defaultWidthPercent: 84,
  },
  {
    id: 'volcano_acid_rain',
    label: '火山活動と酸性雨のしくみ（分野横断）',
    field: 'chemistry',
    defaultCaption: '図 火山ガス・噴出物と酸性雨の発生モデル',
    defaultWidthPercent: 84,
  },
];

export const SECTION_DIAGRAM_MAP: Record<string, string> = {
  'sec-1-phy-light': 'lens_experiment',
  'sec-1-phy-force': 'spring_hooke',
  'sec-1-che-density': 'density_measure',
  'sec-1-che-solution': 'solubility_curve',
  'sec-1-bio-photo': 'btb_test_tubes',
  'sec-1-ear-quake': 'seismic_waves',
  'sec-2-phy-circuit': 'ohms_circuit',
  'sec-2-che-mass': 'oxidation_heating',
  'sec-2-bio-digest': 'digestive_tubes',
  'sec-2-ear-humidity': 'humidity_curve',
  'sec-3-phy-energy': 'movable_pulley',
  'sec-3-che-acid': 'neutralization_beaker',
  'sec-3-bio-genetics': 'mendel_cross',
  'sec-3-ear-sky': 'celestial_sphere',
  'sec-exam-greenhouse': 'carbon_cycle',
  'sec-exam-hydro-energy': 'hydro_energy',
  'sec-exam-volcano-acid': 'volcano_acid_rain',
};

export function getDiagramPreset(presetId: string | undefined): DiagramPresetMeta | undefined {
  if (!presetId) return undefined;
  return DIAGRAM_PRESETS.find((p) => p.id === presetId);
}

export function getSectionDefaultDiagram(sectionId: string): DiagramData | undefined {
  const presetId = SECTION_DIAGRAM_MAP[sectionId];
  const preset = getDiagramPreset(presetId);
  if (!preset) return undefined;
  return {
    kind: 'svg_preset',
    presetId: preset.id,
    caption: preset.defaultCaption,
    widthPercent: preset.defaultWidthPercent,
  };
}

export function findDefaultDiagramForUnit(
  unit: string,
  questionText: string
): DiagramData | undefined {
  const text = `${unit} ${questionText}`;
  let id: string | undefined;
  if (/凸レンズ|実像|虚像|焦点/.test(text)) id = 'lens_experiment';
  else if (/ばね|フック/.test(text)) id = 'spring_hooke';
  else if (/オーム|抵抗器|電圧計|電流計/.test(text)) id = 'ohms_circuit';
  else if (/動滑車/.test(text)) id = 'movable_pulley';
  else if (/磁界|磁力線|方位磁針|棒磁石/.test(text)) id = 'magnetic_field';
  else if (/メスシリンダー|密度/.test(text)) id = 'density_measure';
  else if (/溶解度|再結晶/.test(text)) id = 'solubility_curve';
  else if (/銅粉|マグネシウム|酸化.*質量|ステンレス皿/.test(text)) id = 'oxidation_heating';
  else if (/中和|水酸化ナトリウム/.test(text)) id = 'neutralization_beaker';
  else if (/水上置換/.test(text)) id = 'gas_collection';
  else if (/BTB|オオカナダモ|光合成/.test(text)) id = 'btb_test_tubes';
  else if (/だ液|ヨウ素液|ベネジクト/.test(text)) id = 'digestive_tubes';
  else if (/エンドウ|顕性|潜性|遺伝子/.test(text)) id = 'mendel_cross';
  else if (/P波|S波|初期微動|震源/.test(text)) id = 'seismic_waves';
  else if (/飽和水蒸気量|露点|湿度/.test(text)) id = 'humidity_curve';
  else if (/南中高度|夏至|冬至|透明半球/.test(text)) id = 'celestial_sphere';
  else if (/前線|寒気|暖気/.test(text)) id = 'weather_front';
  else if (/満ち欠け|新月|満月|上弦|下弦/.test(text)) id = 'moon_phases';

  const preset = getDiagramPreset(id);
  if (!preset) return undefined;
  return {
    kind: 'svg_preset',
    presetId: preset.id,
    caption: preset.defaultCaption,
    widthPercent: preset.defaultWidthPercent,
  };
}
