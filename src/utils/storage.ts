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

export function assignDefaultPoints(questions: ScienceQuestion[]): ScienceQuestion[] {
  if (questions.length === 0) return questions;
  const base = Math.floor(100 / questions.length);
  const remainder = 100 - base * questions.length;
  return questions.map((q, idx) => ({
    ...q,
    points: base + (idx < remainder ? 1 : 0),
  }));
}

export function distribute100PointsToWorksheet(worksheet: Worksheet): Worksheet {
  if (isGroupedWorksheet(worksheet) && worksheet.sections) {
    const totalSub = worksheet.sections.reduce((acc, s) => acc + s.subQuestions.length, 0);
    if (totalSub === 0) return worksheet;
    const base = Math.floor(100 / totalSub);
    const remainder = 100 - base * totalSub;
    let cursor = 0;
    const sections: ScienceSection[] = worksheet.sections.map((section) => ({
      ...section,
      subQuestions: section.subQuestions.map((q) => {
        const pts = base + (cursor < remainder ? 1 : 0);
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
