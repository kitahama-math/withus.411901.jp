import {
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
} from '../data/curriculum';
import {
  findDefaultDiagramForUnit,
  getSectionDefaultDiagram,
} from '../data/diagrams';
import { getAllBankQuestions, SECTION_BANK } from '../data/questionBank';
import type {
  DiagramData,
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
import {
  distribute100PointsToWorksheet,
  getRecommendedCleanCount,
} from './storage';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function cloneDiagram(d: DiagramData | undefined): DiagramData | undefined {
  if (!d) return undefined;
  return { ...d };
}

function cloneQuestion(q: ScienceQuestion, number: number): ScienceQuestion {
  return {
    ...q,
    id: makeId('q'),
    number,
    diagram: cloneDiagram(q.diagram),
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
  subQuestions: ScienceQuestion[],
  includeDiagrams = true
): ScienceSection {
  const defaultDiag = includeDiagrams
    ? cloneDiagram(sec.diagram) ?? getSectionDefaultDiagram(sec.id)
    : undefined;
  return {
    ...sec,
    id: makeId('sec'),
    number: sectionNumber,
    diagram: defaultDiag,
    isCrossCurricular: sec.isCrossCurricular,
    crossTags: sec.crossTags ? [...sec.crossTags] : undefined,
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
  includeDiagrams?: boolean;
  autoBalance?: boolean;
}

export interface LocalGenerateResult {
  structure: QuestionStructure;
  suggestedTitle: string;
  sections: ScienceSection[];
  questions: ScienceQuestion[];
  usedFallbackScope: boolean;
  adjustedFromCount?: number;
}

export function generateLocalWorksheet(
  params: LocalGenerateParams
): LocalGenerateResult {
  const defaultTitle =
    params.title.trim() ||
    `${formatGradeLabel(params.grade)} ${formatFieldLabel(params.field)} ${formatDifficultyLabel(params.difficulty)}プリント`;

  const includeDiagrams = params.includeDiagrams !== false;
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

      // Strongly boost cross-grade, cross-field fusion sections for entrance_exam
      if (params.purpose === 'entrance_exam' && sec.isCrossCurricular) {
        score += 28;
      } else if (params.purpose === 'proficiency_test' && sec.isCrossCurricular) {
        score += 10;
      }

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

    const candidatePool = shuffleWithTieBreak(
      scoredSections.map(({ item, score }) => ({ item, score }))
    );

    // For cross-grade/cross-field modes (especially entrance_exam), diversify across fields & grades
    const shouldDiversifySections =
      params.units.length === 0 &&
      (params.purpose === 'entrance_exam' || (params.grade === 'all' && params.field === 'all'));

    const orderedSections: ScienceSection[] = [];
    if (shouldDiversifySections) {
      const remaining = [...candidatePool];
      const usedFields = new Set<string>();
      const usedGrades = new Set<string>();

      while (orderedSections.length < targetSections && remaining.length > 0) {
        let pickIdx = 0;
        if (orderedSections.length > 0) {
          const idxBoth = remaining.findIndex(
            (s) => !usedFields.has(s.field) && !usedGrades.has(s.grade)
          );
          const idxField = remaining.findIndex((s) => !usedFields.has(s.field));
          const idxGrade = remaining.findIndex((s) => !usedGrades.has(s.grade));
          if (idxBoth !== -1) pickIdx = idxBoth;
          else if (idxField !== -1) pickIdx = idxField;
          else if (idxGrade !== -1) pickIdx = idxGrade;
        }
        const [picked] = remaining.splice(pickIdx, 1);
        orderedSections.push(picked);
        usedFields.add(picked.field);
        usedGrades.add(picked.grade);
      }
    } else {
      orderedSections.push(...candidatePool);
    }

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

      chosenSections.push(cloneSection(baseSec, i + 1, pickedSubs, includeDiagrams));
    }

    let finalSections = chosenSections;
    let adjustedFromCount: number | undefined;
    const rawTotal = finalSections.reduce((sum, s) => sum + s.subQuestions.length, 0);
    if (params.autoBalance !== false) {
      const targetClean = getRecommendedCleanCount(rawTotal, rawTotal <= 3);
      if (targetClean && targetClean > rawTotal) {
        const draft: Worksheet = {
          id: 'tmp',
          title: defaultTitle,
          grade: params.grade,
          field: params.field,
          units: params.units,
          difficulty: params.difficulty,
          purpose: params.purpose,
          questionTypes: params.questionTypes,
          structure: 'grouped',
          createdAt: '',
          questions: [],
          sections: finalSections,
        };
        const expanded = expandWorksheetToCount(draft, targetClean, includeDiagrams);
        finalSections = expanded.sections ?? finalSections;
        const afterTotal = finalSections.reduce((sum, s) => sum + s.subQuestions.length, 0);
        if (afterTotal > rawTotal) {
          adjustedFromCount = rawTotal;
        }
      }
    }

    return {
      structure: 'grouped',
      suggestedTitle: defaultTitle,
      sections: finalSections,
      questions: [],
      usedFallbackScope,
      adjustedFromCount,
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

  // Deduplicate by question text and diversify across grades & fields for cross-curricular modes
  const shouldDiversifyFlat =
    params.units.length === 0 &&
    (params.purpose === 'entrance_exam' || (params.grade === 'all' && params.field === 'all'));

  const uniqueList: ScienceQuestion[] = [];
  const seen = new Set<string>();

  if (shouldDiversifyFlat) {
    const remaining = ranked.filter((q) => {
      if (seen.has(q.question)) return false;
      seen.add(q.question);
      return true;
    });
    const fieldCounts = new Map<string, number>();
    const gradeCounts = new Map<string, number>();
    while (uniqueList.length < targetCount && remaining.length > 0) {
      let bestIdx = 0;
      let bestPenalty = Infinity;
      const scanLimit = Math.min(remaining.length, 24);
      for (let i = 0; i < scanLimit; i++) {
        const q = remaining[i];
        const penalty =
          (fieldCounts.get(q.field) ?? 0) * 3 +
          (gradeCounts.get(q.grade) ?? 0) * 2 +
          i * 0.15;
        if (penalty < bestPenalty) {
          bestPenalty = penalty;
          bestIdx = i;
        }
      }
      const [picked] = remaining.splice(bestIdx, 1);
      uniqueList.push(cloneQuestion(picked, uniqueList.length + 1));
      fieldCounts.set(picked.field, (fieldCounts.get(picked.field) ?? 0) + 1);
      gradeCounts.set(picked.grade, (gradeCounts.get(picked.grade) ?? 0) + 1);
    }
  } else {
    for (const q of ranked) {
      if (uniqueList.length >= targetCount) break;
      if (seen.has(q.question)) continue;
      seen.add(q.question);
      uniqueList.push(cloneQuestion(q, uniqueList.length + 1));
    }
  }

  // If still fewer than requested, cycle cleanly
  let cursor = 0;
  while (uniqueList.length < targetCount && ranked.length > 0) {
    const q = ranked[cursor % ranked.length];
    uniqueList.push(cloneQuestion(q, uniqueList.length + 1));
    cursor++;
  }

  // Attach matching textbook diagrams in flat mode (avoid duplicating identical diagrams back-to-back)
  if (includeDiagrams) {
    const usedPresetIds = new Set<string>();
    for (const q of uniqueList) {
      if (q.diagram) continue;
      const found = findDefaultDiagramForUnit(q.unit, q.question);
      if (found?.presetId && !usedPresetIds.has(found.presetId)) {
        q.diagram = found;
        usedPresetIds.add(found.presetId);
      }
    }
  }

  let finalQuestions = uniqueList;
  let adjustedFromCount: number | undefined;
  if (params.autoBalance !== false) {
    const targetClean = getRecommendedCleanCount(finalQuestions.length, finalQuestions.length <= 3);
    if (targetClean && targetClean > finalQuestions.length) {
      const draft: Worksheet = {
        id: 'tmp',
        title: defaultTitle,
        grade: params.grade,
        field: params.field,
        units: params.units,
        difficulty: params.difficulty,
        purpose: params.purpose,
        questionTypes: params.questionTypes,
        structure: 'flat',
        createdAt: '',
        questions: finalQuestions,
        sections: [],
      };
      const expanded = expandWorksheetToCount(draft, targetClean, includeDiagrams);
      finalQuestions = expanded.questions;
      if (finalQuestions.length > uniqueList.length) {
        adjustedFromCount = uniqueList.length;
      }
    }
  }

  return {
    structure: 'flat',
    suggestedTitle: defaultTitle,
    sections: [],
    questions: finalQuestions,
    usedFallbackScope,
    adjustedFromCount,
  };
}

export type SwapScope = 'same_unit' | 'same_field' | 'all';

export interface SwapQuestionCandidate {
  question: ScienceQuestion;
  alreadyUsed: boolean;
  score: number;
}

export interface SectionSwapCandidate {
  section: ScienceSection;
  alreadyUsed: boolean;
  score: number;
}

function deterministicHash(str: string, seed: number): number {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

export function listSwapQuestionCandidates(params: {
  question: ScienceQuestion;
  action: SwapAction;
  scope: SwapScope;
  keyword: string;
  existingTexts: Set<string>;
  sectionContext?: ScienceSection;
  shuffleSeed?: number;
}): SwapQuestionCandidate[] {
  const {
    question,
    action,
    scope,
    keyword,
    existingTexts,
    sectionContext,
    shuffleSeed = 0,
  } = params;
  const allBank = getAllBankQuestions();
  const targetUnit = sectionContext?.unit ?? question.unit;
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

  const currentRank = difficultyRank(question.difficulty);
  const targetDiffRank =
    action === 'easier'
      ? Math.max(0, currentRank - 1)
      : action === 'harder'
        ? Math.min(2, currentRank + 1)
        : currentRank;

  const kwCleaned = keyword
    .split(/[\s、,・。/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 1);

  const candidates: SwapQuestionCandidate[] = [];

  for (const q of allBank) {
    // Always exclude the exact current question
    if (q.question === question.question) continue;

    // Scope filter
    if (scope === 'same_unit' && q.unit !== targetUnit) continue;
    if (scope === 'same_field' && q.field !== question.field) continue;

    // Action strict filters where expected
    if (desiredType && q.type !== desiredType) continue;
    if (action === 'easier') {
      const r = difficultyRank(q.difficulty);
      if (currentRank > 0 ? r >= currentRank : r !== 0) continue;
    }
    if (action === 'harder') {
      const r = difficultyRank(q.difficulty);
      if (currentRank < 2 ? r <= currentRank : r !== 2) continue;
    }

    // Keyword filter (substring match across text, unit, answer, keyPoint, choices)
    if (kwCleaned.length > 0) {
      const haystack = `${q.unit} ${q.question} ${q.answer} ${q.keyPoint} ${q.choices?.join(' ') ?? ''}`;
      const allHit = kwCleaned.every((kw) => haystack.includes(kw));
      if (!allHit) continue;
    }

    const alreadyUsed = existingTexts.has(q.question);
    let score = 0;
    if (!alreadyUsed) score += 100;
    if (q.unit === targetUnit) score += 20;
    if (q.field === question.field) score += 12;
    if (q.grade === question.grade) score += 6;

    if (action === 'similar') {
      if (q.type === question.type) score += 8;
      if (q.difficulty === question.difficulty) score += 6;
    } else if (action === 'replace') {
      if (q.type !== question.type) score += 3;
    } else {
      const diffGap = Math.abs(difficultyRank(q.difficulty) - targetDiffRank);
      score += diffGap === 0 ? 5 : diffGap === 1 ? 2 : 0;
    }

    candidates.push({ question: q, alreadyUsed, score });
  }

  if (shuffleSeed > 0) {
    // Keep unused ahead of alreadyUsed while shuffling within each group so every click surfaces fresh questions
    candidates.sort((a, b) => {
      if (a.alreadyUsed !== b.alreadyUsed) return a.alreadyUsed ? 1 : -1;
      const ha = deterministicHash(a.question.id + a.question.question, shuffleSeed);
      const hb = deterministicHash(b.question.id + b.question.question, shuffleSeed);
      return hb - ha;
    });
  } else {
    candidates.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.question.id.localeCompare(b.question.id);
    });
  }

  return candidates;
}

export function buildSwappedQuestion(
  candidate: ScienceQuestion,
  number: number,
  points?: number
): ScienceQuestion {
  const cloned = cloneQuestion(candidate, number);
  if (typeof points === 'number') {
    cloned.points = points;
  }
  return cloned;
}

export function listSectionSwapCandidates(params: {
  section: ScienceSection;
  usedTitles: Set<string>;
  fieldFilter: ScienceField;
  keyword: string;
}): SectionSwapCandidate[] {
  const { section, usedTitles, fieldFilter, keyword } = params;
  const kwCleaned = keyword
    .split(/[\s、,・。/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 1);

  const list: SectionSwapCandidate[] = [];
  for (const sec of SECTION_BANK) {
    if (sec.title === section.title) continue;
    if (fieldFilter !== 'all' && sec.field !== fieldFilter) continue;
    if (kwCleaned.length > 0) {
      const haystack = `${sec.title} ${sec.unit} ${sec.leadText} ${sec.crossTags?.join(' ') ?? ''}`;
      if (!kwCleaned.every((kw) => haystack.includes(kw))) continue;
    }

    const alreadyUsed = usedTitles.has(sec.title);
    let score = 0;
    if (!alreadyUsed) score += 100;
    if (sec.field === section.field) score += 16;
    if (sec.grade === section.grade) score += 10;
    if (sec.isCrossCurricular) score += 6;

    list.push({ section: sec, alreadyUsed, score });
  }

  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.section.id.localeCompare(b.section.id);
  });

  return list;
}

export function buildSwappedSection(
  template: ScienceSection,
  targetSection: ScienceSection,
  questionTypes: QuestionType[],
  difficulty: DifficultyLevel,
  includeDiagrams = true
): ScienceSection {
  const subCount = Math.max(1, targetSection.subQuestions.length);
  const rankedSubs = template.subQuestions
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

  const next = cloneSection(template, targetSection.number, rankedSubs, includeDiagrams);
  return {
    ...next,
    subQuestions: next.subQuestions.map((sq, idx) => ({
      ...sq,
      points: targetSection.subQuestions[idx]?.points ?? sq.points,
    })),
  };
}

export function swapLocalQuestion(
  question: ScienceQuestion,
  action: SwapAction,
  customInstruction: string,
  existingTexts: Set<string>,
  sectionContext?: ScienceSection
): ScienceQuestion | null {
  const list = listSwapQuestionCandidates({
    question,
    action,
    scope: 'same_field',
    keyword: customInstruction,
    existingTexts,
    sectionContext,
    shuffleSeed: Date.now() & 0xffff,
  });
  if (list.length === 0) return null;
  return buildSwappedQuestion(list[0].question, question.number, question.points);
}

export function regenerateLocalSection(
  section: ScienceSection,
  usedTitles: Set<string>,
  questionTypes: QuestionType[],
  difficulty: DifficultyLevel
): ScienceSection | null {
  const list = listSectionSwapCandidates({
    section,
    usedTitles,
    fieldFilter: 'all',
    keyword: '',
  });
  if (list.length === 0) return null;
  const unused = list.filter((c) => !c.alreadyUsed);
  const pool = unused.length > 0 ? unused : list;
  const picked = pool[Math.floor(Math.random() * pool.length)].section;
  return buildSwappedSection(picked, section, questionTypes, difficulty, true);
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

/**
 * Increase a worksheet's question count to `targetCount` so whitespace is balanced
 * and 100-point scoring splits cleanly.
 */
export function expandWorksheetToCount(
  worksheet: Worksheet,
  targetCount: number,
  includeDiagrams = true
): Worksheet {
  const isGrouped =
    worksheet.structure === 'grouped' &&
    Array.isArray(worksheet.sections) &&
    worksheet.sections.length > 0;

  if (isGrouped && worksheet.sections) {
    const sections: ScienceSection[] = worksheet.sections.map((s) => ({
      ...s,
      subQuestions: s.subQuestions.map((q) => ({ ...q })),
    }));
    let currentTotal = sections.reduce((sum, s) => sum + s.subQuestions.length, 0);
    let need = targetCount - currentTotal;
    if (need <= 0) return distribute100PointsToWorksheet(worksheet);

    // If adding 3 or more questions, append a fresh diverse section first!
    if (need >= 3) {
      const usedTitles = new Set(sections.map((s) => s.title));
      const usedFields = new Set(sections.map((s) => s.field));
      const usedGrades = new Set(sections.map((s) => s.grade));
      const candidates = SECTION_BANK.filter((s) => !usedTitles.has(s.title)).map((sec) => {
        let score = 0;
        if (worksheet.grade === 'all' || sec.grade === worksheet.grade) score += 16;
        if (worksheet.field === 'all' || sec.field === worksheet.field) score += 14;
        if (worksheet.units.length > 0 && worksheet.units.includes(sec.unit)) score += 22;
        if (worksheet.purpose === 'entrance_exam' && sec.isCrossCurricular) score += 26;
        if (!usedFields.has(sec.field)) score += 8;
        if (!usedGrades.has(sec.grade)) score += 5;
        return { item: sec, score };
      });
      const ranked = shuffleWithTieBreak(candidates);
      if (ranked.length > 0) {
        const picked = ranked[0];
        const takeSubs = Math.min(picked.subQuestions.length, need);
        const cloned = cloneSection(
          picked,
          sections.length + 1,
          picked.subQuestions.slice(0, takeSubs),
          includeDiagrams
        );
        sections.push(cloned);
        currentTotal += cloned.subQuestions.length;
        need = targetCount - currentTotal;
      }
    }

    // Top up remaining questions evenly across existing sections (shortest section first)
    let safety = 0;
    while (need > 0 && safety < 20) {
      safety += 1;
      const shortest = [...sections].sort(
        (a, b) => a.subQuestions.length - b.subQuestions.length
      )[0];
      const workingWs: Worksheet = { ...worksheet, sections };
      const picked = pickLocalAdditionalQuestion(workingWs, shortest.id);
      if (!picked) break;
      shortest.subQuestions.push({
        ...picked,
        number: shortest.subQuestions.length + 1,
      });
      need -= 1;
    }

    return distribute100PointsToWorksheet({ ...worksheet, sections });
  }

  // Flat mode
  const questions = worksheet.questions.map((q) => ({ ...q }));
  let safety = 0;
  while (questions.length < targetCount && safety < 30) {
    safety += 1;
    const workingWs: Worksheet = { ...worksheet, questions };
    const picked = pickLocalAdditionalQuestion(workingWs);
    if (!picked) break;
    questions.push({
      ...picked,
      number: questions.length + 1,
    });
  }

  return distribute100PointsToWorksheet({ ...worksheet, questions });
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
