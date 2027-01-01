import type { PrintSettings, ScienceQuestion, ScienceSection, Worksheet } from '../types';

const WORKSHEETS_KEY = 'rikalab_worksheets_v1';
const PRINT_SETTINGS_KEY = 'rikalab_print_settings_v1';

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  columns: 1,
  fontSize: 'md',
  density: 'normal',
  showPoints: true,
  showHints: false,
  showUnitMeta: true,
  showCommonMistake: true,
  showDiagrams: true,
  headerStyle: 'test',
};

export function loadSavedWorksheets(): Worksheet[] {
  try {
    const raw = localStorage.getItem(WORKSHEETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWorksheets(worksheets: Worksheet[]): void {
  try {
    localStorage.setItem(WORKSHEETS_KEY, JSON.stringify(worksheets));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadPrintSettings(): PrintSettings {
  try {
    const raw = localStorage.getItem(PRINT_SETTINGS_KEY);
    if (!raw) return DEFAULT_PRINT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PRINT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_PRINT_SETTINGS;
  }
}

export function savePrintSettings(settings: PrintSettings): void {
  try {
    localStorage.setItem(PRINT_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function isGroupedWorksheet(worksheet: Worksheet): boolean {
  return worksheet.structure === 'grouped' && Array.isArray(worksheet.sections) && worksheet.sections.length > 0;
}

export function getAllQuestions(worksheet: Worksheet): ScienceQuestion[] {
  if (isGroupedWorksheet(worksheet) && worksheet.sections) {
    return worksheet.sections.flatMap((s) => s.subQuestions);
  }
  return worksheet.questions ?? [];
}

export function getQuestionCount(worksheet: Worksheet): number {
  return getAllQuestions(worksheet).length;
}

export function getTotalPoints(worksheet: Worksheet): number {
  return getAllQuestions(worksheet).reduce(
    (sum, q) => sum + (typeof q.points === 'number' ? q.points : 0),
    0
  );
}

function typeWeightPriority(q: ScienceQuestion): number {
  if (q.type === 'descriptive') return 0;
  if (q.type === 'calculation') return 1;
  if (q.type === 'short_answer') return 2;
  return 3;
}

function buildCleanPointValues(questions: ScienceQuestion[]): number[] {
  const n = questions.length;
  if (n === 0) return [];
  if (100 % n === 0) {
    return questions.map(() => 100 / n);
  }

  // Prefer multiples of 5 for easy grading whenever n <= 20
  if (n <= 20) {
    const units = 20; // 20 * 5 = 100
    const baseUnits = Math.floor(units / n);
    let remUnits = units - baseUnits * n;
    const values = questions.map(() => baseUnits * 5);
    const rankedIdx = questions
      .map((q, idx) => ({ idx, prio: typeWeightPriority(q) }))
      .sort((a, b) => a.prio - b.prio || a.idx - b.idx);
    let cursor = 0;
    while (remUnits > 0) {
      values[rankedIdx[cursor % rankedIdx.length].idx] += 5;
      remUnits -= 1;
      cursor += 1;
    }
    return values;
  }

  const base = Math.floor(100 / n);
  let remainder = 100 - base * n;
  const values = questions.map(() => base);
  const rankedIdx = questions
    .map((q, idx) => ({ idx, prio: typeWeightPriority(q) }))
    .sort((a, b) => a.prio - b.prio || a.idx - b.idx);
  let cursor = 0;
  while (remainder > 0) {
    values[rankedIdx[cursor % rankedIdx.length].idx] += 1;
    remainder -= 1;
    cursor += 1;
  }
  return values;
}

export function assignDefaultPoints(questions: ScienceQuestion[]): ScienceQuestion[] {
  if (questions.length === 0) return questions;
  const values = buildCleanPointValues(questions);
  return questions.map((q, idx) => ({
    ...q,
    points: values[idx],
  }));
}

export function distribute100PointsToWorksheet(worksheet: Worksheet): Worksheet {
  if (isGroupedWorksheet(worksheet) && worksheet.sections) {
    const flat = worksheet.sections.flatMap((s) => s.subQuestions);
    if (flat.length === 0) return worksheet;
    const values = buildCleanPointValues(flat);
    let cursor = 0;
    const sections: ScienceSection[] = worksheet.sections.map((section) => ({
      ...section,
      subQuestions: section.subQuestions.map((q) => {
        const pts = values[cursor];
        cursor += 1;
        return { ...q, points: pts };
      }),
    }));
    return { ...worksheet, sections };
  }

  return {
    ...worksheet,
    questions: assignDefaultPoints(worksheet.questions),
  };
}

export function isUniformPointCount(count: number): boolean {
  return count > 0 && 100 % count === 0;
}

export function summarizePointTarget(targetCount: number): string {
  if (targetCount > 0 && 100 % targetCount === 0) {
    return `全問${100 / targetCount}点`;
  }
  if (targetCount === 12) return '10点×8・5点×4';
  if (targetCount === 15) return '10点×5・5点×10';
  return '100点配分';
}

export function getRecommendedCleanCount(
  currentCount: number,
  hasExcessWhitespace: boolean
): number | null {
  if (currentCount <= 0 || currentCount >= 25) return null;

  const isUniform = 100 % currentCount === 0;
  if (isUniform && !hasExcessWhitespace) return null;

  const candidates = [5, 10, 15, 20, 25];
  for (const c of candidates) {
    if (c > currentCount) {
      return c;
    }
  }
  return null;
}
