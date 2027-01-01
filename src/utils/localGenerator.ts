import {
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
} from '../data/curriculum';
import { getAllBankQuestions, SECTION_BANK } from '../data/questionBank';
import type {
  DifficultyLevel,
  ExamPurpose,
  GradeLevel,
  QuestionStructure,
  QuestionType,
  ScienceField,
  ScienceQuestion,
  ScienceSection,
  SwapAction,
  Worksheet,
} from '../types';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function cloneQuestion(q: ScienceQuestion, number: number): ScienceQuestion {
  return {
    ...q,
    id: makeId('q'),
    number,
    choices: q.choices ? [...q.choices] : undefined,
    acceptedAnswers: q.acceptedAnswers ? [...q.acceptedAnswers] : undefined,
    rubricPoints: q.rubricPoints ? [...q.rubricPoints] : undefined,
    tableData: q.tableData
      ? {
          caption: q.tableData.caption,
          headers: [...q.tableData.headers],
          rows: q.tableData.rows.map((r) => [...r]),
        }
      : undefined,
  };
}

function cloneSection(
  sec: ScienceSection,
  sectionNumber: number,
  subQuestions: ScienceQuestion[]
): ScienceSection {
  return {
    ...sec,
    id: makeId('sec'),
    number: sectionNumber,
    tableData: sec.tableData
      ? {
          caption: sec.tableData.caption,
          headers: [...sec.tableData.headers],
          rows: sec.tableData.rows.map((r) => [...r]),
        }
      : undefined,
    subQuestions: subQuestions.map((q, idx) => cloneQuestion(q, idx + 1)),
  };
}

function difficultyRank(d: DifficultyLevel): number {
  return d === 'basic' ? 0 : d === 'standard' ? 1 : 2;
}

function matchesOrderPreset(q: ScienceQuestion, orderPreset: string): number {
  if (orderPreset === 'calc_heavy') return q.type === 'calculation' ? 4 : 0;
  if (orderPreset === 'desc_heavy') return q.type === 'descriptive' ? 4 : 0;
  if (orderPreset === 'term_heavy') return q.type === 'short_answer' ? 4 : 0;
  if (orderPreset === 'choice_heavy') return q.type === 'multiple_choice' ? 4 : 0;
  if (orderPreset === 'table_analysis') return q.tableData ? 4 : 0;
  if (orderPreset === 'mistake_check') return q.commonMistake ? 3 : 0;
  if (orderPreset === 'entrance_exam') return q.difficulty === 'advanced' ? 3 : q.difficulty === 'standard' ? 1 : 0;
  if (orderPreset === 'formula_focus') {
    const text = `${q.question}${q.answer}${q.explanation}`;
    return /化学反応式|化学式|電離式|イオン|→|H₂|O₂|CO₂/.test(text) ? 4 : 0;
  }
  return 0;
}

function matchesPurpose(q: ScienceQuestion, purpose: ExamPurpose): number {
  if (purpose === 'retest_followup') {
    return q.difficulty === 'basic' ? 3 : q.difficulty === 'standard' ? 1 : -1;
  }
  if (purpose === 'entrance_exam') {
    return q.difficulty === 'advanced' ? 3 : q.difficulty === 'standard' ? 2 : 0;
  }
  if (purpose === 'proficiency_test') {
    return q.tableData || q.type === 'descriptive' || q.type === 'calculation' ? 2 : 0;
  }
  return q.difficulty === 'standard' ? 2 : 1;
}

function matchesKeywords(text: string, customFocus: string): number {
  const cleaned = customFocus
    .split(/[\s、,・。/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  if (cleaned.length === 0) return 0;
  let score = 0;
  for (const kw of cleaned) {
    if (text.includes(kw)) score += 3;
  }
  return score;
}

function shuffleWithTieBreak<T>(items: { item: T; score: number }[]): T[] {
  return items
    .map((entry) => ({
      ...entry,
      rand: Math.random() * 0.6,
    }))
    .sort((a, b) => b.score + b.rand - (a.score + a.rand))
    .map((e) => e.item);
}

export interface LocalGenerateParams {
  title: string;
  grade: GradeLevel;
  field: ScienceField;
  units: string[];
  difficulty: DifficultyLevel;
  purpose: ExamPurpose;
  structure: QuestionStructure;
  questionCount: number;
  sectionCount: number;
  subQuestionsPerSection: number;
  questionTypes: QuestionType[];
  orderPreset: string;
  customFocus: string;
}

export interface LocalGenerateResult {
  structure: QuestionStructure;
  suggestedTitle: string;
  sections: ScienceSection[];
  questions: ScienceQuestion[];
  usedFallbackScope: boolean;
}

export function generateLocalWorksheet(
  params: LocalGenerateParams
): LocalGenerateResult {
  const defaultTitle =
    params.title.trim() ||
    `${formatGradeLabel(params.grade)} ${formatFieldLabel(params.field)} ${formatDifficultyLabel(params.difficulty)}プリント`;

  const allBank = getAllBankQuestions();

  if (params.structure === 'grouped') {
    const targetSections = Math.min(Math.max(params.sectionCount || 2, 1), 8);
    const targetSubs = Math.min(Math.max(params.subQuestionsPerSection || 3, 1), 8);

    const scoredSections = SECTION_BANK.map((sec) => {
      let score = 0;
      const gradeMatch = params.grade === 'all' || sec.grade === params.grade;
      const fieldMatch = params.field === 'all' || sec.field === params.field;
      const unitMatch = params.units.length === 0 || params.units.includes(sec.unit);

      if (gradeMatch) score += 20;
      if (fieldMatch) score += 16;
      if (params.units.length > 0 && unitMatch) score += 30;
      if (params.orderPreset === 'table_analysis' && sec.tableData) score += 5;

      const secText = `${sec.title} ${sec.unit} ${sec.leadText} ${sec.subQuestions
        .map((q) => q.question + q.answer)
        .join(' ')}`;
      score += matchesKeywords(secText, params.customFocus);

      for (const sq of sec.subQuestions) {
        if (params.questionTypes.includes(sq.type)) score += 1.2;
        score += matchesPurpose(sq, params.purpose) * 0.4;
        score += matchesOrderPreset(sq, params.orderPreset) * 0.5;
        const diffGap = Math.abs(difficultyRank(sq.difficulty) - difficultyRank(params.difficulty));
        score += diffGap === 0 ? 1.5 : diffGap === 1 ? 0.5 : -0.5;
      }

      return { item: sec, score, strictMatch: gradeMatch && fieldMatch && unitMatch };
    });

    const strictCount = scoredSections.filter((s) => s.strictMatch).length;
    const usedFallbackScope = strictCount < targetSections;

    const orderedSections = shuffleWithTieBreak(
      scoredSections.map(({ item, score }) => ({ item, score }))
    );

    const chosenSections: ScienceSection[] = [];
    for (let i = 0; i < targetSections; i++) {
      const baseSec = orderedSections[i % orderedSections.length];
      // Rank sub-questions inside the chosen section
      const rankedSubs = baseSec.subQuestions
        .map((sq) => {
          let qScore = 0;
          if (params.questionTypes.includes(sq.type)) qScore += 3;
          qScore += matchesOrderPreset(sq, params.orderPreset);
          qScore += matchesPurpose(sq, params.purpose);
          const diffGap = Math.abs(difficultyRank(sq.difficulty) - difficultyRank(params.difficulty));
          qScore += diffGap === 0 ? 2 : diffGap === 1 ? 1 : 0;
          return { item: sq, score: qScore };
        })
        .sort((a, b) => b.score - a.score)
        .map((x) => x.item);

      const pickedSubs = rankedSubs.slice(0, targetSubs);

      // If teacher asked for more sub-questions than this section has, fill from same field/grade
      if (pickedSubs.length < targetSubs) {
        const pickedTexts = new Set(pickedSubs.map((q) => q.question));
        const extraPool = allBank
          .filter((q) => !pickedTexts.has(q.question))
          .map((q) => {
            let s = 0;
            if (q.unit === baseSec.unit) s += 15;
            if (q.field === baseSec.field) s += 10;
            if (q.grade === baseSec.grade) s += 8;
            if (params.questionTypes.includes(q.type)) s += 2;
            s += matchesOrderPreset(q, params.orderPreset);
            return { item: q, score: s };
          });
        const sortedExtra = shuffleWithTieBreak(extraPool);
        for (const ex of sortedExtra) {
          if (pickedSubs.length >= targetSubs) break;
          pickedSubs.push(ex);
        }
      }

      // Keep nice progression from basic to advanced inside each section
      pickedSubs.sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));

      chosenSections.push(cloneSection(baseSec, i + 1, pickedSubs));
    }

    return {
      structure: 'grouped',
      suggestedTitle: defaultTitle,
      sections: chosenSections,
      questions: [],
      usedFallbackScope,
    };
  }

  // Flat question list mode
  const targetCount = Math.min(Math.max(params.questionCount || 5, 1), 30);
  const scoredQuestions = allBank.map((q) => {
    let score = 0;
    const gradeMatch = params.grade === 'all' || q.grade === params.grade;
    const fieldMatch = params.field === 'all' || q.field === params.field;
    const unitMatch = params.units.length === 0 || params.units.includes(q.unit);
    const typeMatch = params.questionTypes.includes(q.type);

    if (gradeMatch) score += 18;
    if (fieldMatch) score += 14;
    if (params.units.length > 0 && unitMatch) score += 26;
    if (typeMatch) score += 8;

    const diffGap = Math.abs(difficultyRank(q.difficulty) - difficultyRank(params.difficulty));
    score += diffGap === 0 ? 4 : diffGap === 1 ? 1.5 : -1;

    score += matchesPurpose(q, params.purpose);
    score += matchesOrderPreset(q, params.orderPreset);
    score += matchesKeywords(`${q.unit} ${q.question} ${q.answer}`, params.customFocus);

    return { item: q, score, strictMatch: gradeMatch && fieldMatch && unitMatch };
  });

  const strictCount = scoredQuestions.filter((q) => q.strictMatch).length;
  const usedFallbackScope = strictCount < targetCount;

  const ranked = shuffleWithTieBreak(
    scoredQuestions.map(({ item, score }) => ({ item, score }))
  );

  // Deduplicate by question text so there are no identical questions
  const uniqueList: ScienceQuestion[] = [];
  const seen = new Set<string>();
  for (const q of ranked) {
    if (uniqueList.length >= targetCount) break;
    if (seen.has(q.question)) continue;
    seen.add(q.question);
    uniqueList.push(cloneQuestion(q, uniqueList.length + 1));
  }

  // If still fewer than requested, cycle cleanly
  let cursor = 0;
  while (uniqueList.length < targetCount && ranked.length > 0) {
    const q = ranked[cursor % ranked.length];
    uniqueList.push(cloneQuestion(q, uniqueList.length + 1));
    cursor++;
  }

  return {
    structure: 'flat',
    suggestedTitle: defaultTitle,
    sections: [],
    questions: uniqueList,
    usedFallbackScope,
  };
}

export function swapLocalQuestion(
  question: ScienceQuestion,
  action: SwapAction,
  customInstruction: string,
  existingTexts: Set<string>,
  sectionContext?: ScienceSection
): ScienceQuestion | null {
  const allBank = getAllBankQuestions();
  const desiredType: QuestionType | null =
    action === 'to_descriptive'
      ? 'descriptive'
      : action === 'to_calculation'
        ? 'calculation'
        : action === 'to_multiple_choice'
          ? 'multiple_choice'
          : action === 'to_short_answer'
            ? 'short_answer'
            : null;

  const targetDiffRank =
    action === 'easier'
      ? Math.max(0, difficultyRank(question.difficulty) - 1)
      : action === 'harder'
        ? Math.min(2, difficultyRank(question.difficulty) + 1)
        : difficultyRank(question.difficulty);

  const candidates = allBank
    .filter((q) => q.question !== question.question)
    .map((q) => {
      let score = 0;
      if (!existingTexts.has(q.question)) score += 12;
      if (q.unit === (sectionContext?.unit ?? question.unit)) score += 14;
      if (q.field === question.field) score += 10;
      if (q.grade === question.grade) score += 6;

      if (desiredType) {
        score += q.type === desiredType ? 25 : -10;
      } else if (action === 'similar') {
        score += q.type === question.type ? 6 : 0;
      }

      const diffGap = Math.abs(difficultyRank(q.difficulty) - targetDiffRank);
      if (action === 'easier' || action === 'harder') {
        score += diffGap === 0 ? 18 : diffGap === 1 ? 6 : -6;
      } else {
        score += diffGap === 0 ? 4 : diffGap === 1 ? 2 : 0;
      }

      if (customInstruction.trim()) {
        score += matchesKeywords(
          `${q.unit} ${q.question} ${q.answer} ${q.keyPoint}`,
          customInstruction
        ) * 4;
      }

      return { item: q, score };
    });

  const sorted = shuffleWithTieBreak(candidates);
  if (sorted.length === 0) return null;
  return cloneQuestion(sorted[0], question.number);
}

export function regenerateLocalSection(
  section: ScienceSection,
  usedTitles: Set<string>,
  questionTypes: QuestionType[],
  difficulty: DifficultyLevel
): ScienceSection | null {
  const candidates = SECTION_BANK.filter((s) => s.title !== section.title).map((sec) => {
    let score = 0;
    if (!usedTitles.has(sec.title)) score += 20;
    if (sec.grade === section.grade) score += 12;
    if (sec.field === section.field) score += 10;
    return { item: sec, score };
  });

  const sorted = shuffleWithTieBreak(candidates);
  if (sorted.length === 0) return null;

  const picked = sorted[0];
  const subCount = Math.max(1, section.subQuestions.length);
  const rankedSubs = picked.subQuestions
    .map((sq) => {
      let qScore = 0;
      if (questionTypes.includes(sq.type)) qScore += 3;
      const diffGap = Math.abs(difficultyRank(sq.difficulty) - difficultyRank(difficulty));
      qScore += diffGap === 0 ? 2 : diffGap === 1 ? 1 : 0;
      return { item: sq, score: qScore };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item)
    .slice(0, subCount)
    .sort((a, b) => difficultyRank(a.difficulty) - difficultyRank(b.difficulty));

  return cloneSection(picked, section.number, rankedSubs);
}

export function pickLocalAdditionalQuestion(
  worksheet: Worksheet,
  sectionId?: string
): ScienceQuestion | null {
  const allBank = getAllBankQuestions();
  const usedTexts = new Set<string>();
  let targetGrade = worksheet.grade === 'all' ? null : worksheet.grade;
  let targetField = worksheet.field === 'all' ? null : worksheet.field;
  let targetUnit: string | null = null;
  let nextNumber = worksheet.questions.length + 1;

  if (worksheet.sections && worksheet.sections.length > 0) {
    for (const sec of worksheet.sections) {
      for (const sq of sec.subQuestions) usedTexts.add(sq.question);
    }
    const targetSec = worksheet.sections.find((s) => s.id === sectionId);
    if (targetSec) {
      targetGrade = targetSec.grade;
      targetField = targetSec.field;
      targetUnit = targetSec.unit;
      nextNumber = targetSec.subQuestions.length + 1;
    }
  } else {
    for (const q of worksheet.questions) usedTexts.add(q.question);
  }

  const scored = allBank
    .filter((q) => !usedTexts.has(q.question))
    .map((q) => {
      let score = 0;
      if (targetUnit && q.unit === targetUnit) score += 20;
      if (targetField && q.field === targetField) score += 12;
      if (targetGrade && q.grade === targetGrade) score += 8;
      if (worksheet.questionTypes.includes(q.type)) score += 3;
      return { item: q, score };
    });

  const sorted = shuffleWithTieBreak(scored);
  if (sorted.length === 0) return null;
  return cloneQuestion(sorted[0], nextNumber);
}

export function exportWorksheetsJsonFile(worksheets: Worksheet[]): string {
  const blob = new Blob([JSON.stringify(worksheets, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `science_worksheets_${dateTag}.json`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export function parseImportedWorksheetsJson(raw: string): Worksheet[] {
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('保存データの形式が正しくありません。');
  }
  const valid = parsed.filter(
    (item): item is Worksheet =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as Worksheet).id === 'string' &&
      typeof (item as Worksheet).title === 'string'
  );
  if (valid.length === 0) {
    throw new Error('読み込めるプリントデータが見つかりませんでした。');
  }
  return valid;
}
