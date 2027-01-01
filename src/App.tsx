import { CheckCircle2, Loader2, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnswerSheet } from './components/AnswerSheet';
import { BuilderModal } from './components/BuilderModal';
import { EmptyStage } from './components/EmptyStage';
import { PrintableWorksheet } from './components/PrintableWorksheet';
import { PrintToolbar } from './components/PrintToolbar';
import { SavedLibraryView } from './components/SavedLibraryView';
import {
  EXAM_PURPOSE_OPTIONS,
  formatGradeLabel,
  type QuickPreset,
} from './data/curriculum';
import type {
  AppNavTab,
  DifficultyLevel,
  ExamPurpose,
  GradeLevel,
  PrintScope,
  PrintSettings,
  QuestionField,
  QuestionStructure,
  QuestionType,
  ScienceField,
  ScienceQuestion,
  ScienceSection,
  SheetTab,
  SwapAction,
  Worksheet,
} from './types';
import {
  exportWorksheetsJsonFile,
  generateLocalWorksheet,
  parseImportedWorksheetsJson,
  pickLocalAdditionalQuestion,
  regenerateLocalSection,
  swapLocalQuestion,
} from './utils/localGenerator';
import { exportWorksheetPdf } from './utils/pdfExport';
import {
  distribute100PointsToWorksheet,
  getQuestionCount,
  isGroupedWorksheet,
  loadPrintSettings,
  loadSavedWorksheets,
  savePrintSettings,
  saveWorksheets,
} from './utils/storage';

export default function App() {
  const [navTab, setNavTab] = useState<AppNavTab>('create');
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Builder state
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState<GradeLevel>('2');
  const [field, setField] = useState<ScienceField>('all');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('standard');
  const [purpose, setPurpose] = useState<ExamPurpose>('regular_exam');
  const [structure, setStructure] = useState<QuestionStructure>('grouped');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [sectionCount, setSectionCount] = useState<number>(2);
  const [subQuestionsPerSection, setSubQuestionsPerSection] = useState<number>(3);
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>([
    'multiple_choice',
    'short_answer',
    'calculation',
  ]);
  const [orderPreset, setOrderPreset] = useState<string>('');
  const [customFocus, setCustomFocus] = useState('');

  // Generation / editing / PDF state
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isAddingSimilar, setIsAddingSimilar] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [replacingSectionId, setReplacingSectionId] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Active worksheet & print preview state
  const [activeWorksheet, setActiveWorksheet] = useState<Worksheet | null>(null);
  const [sheetTab, setSheetTab] = useState<SheetTab>('worksheet');
  const [printScope, setPrintScope] = useState<PrintScope>('all');
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() =>
    loadPrintSettings()
  );

  // Saved library
  const [savedWorksheets, setSavedWorksheets] = useState<Worksheet[]>(() =>
    loadSavedWorksheets()
  );

  // Offscreen clean DOM sources for exact A4 PDF pagination
  const pdfWorksheetRef = useRef<HTMLDivElement | null>(null);
  const pdfAnswerSheetRef = useRef<HTMLDivElement | null>(null);
  const pdfModelAnswersRef = useRef<HTMLDivElement | null>(null);
  const pdfExplanationsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    savePrintSettings(printSettings);
  }, [printSettings]);

  useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(null), 3800);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  const isCurrentSaved = useMemo(() => {
    if (!activeWorksheet) return false;
    return savedWorksheets.some((ws) => ws.id === activeWorksheet.id);
  }, [activeWorksheet, savedWorksheets]);

  function syncActiveWorksheet(updated: Worksheet) {
    setActiveWorksheet(updated);
    if (savedWorksheets.some((ws) => ws.id === updated.id)) {
      const nextSaved = savedWorksheets.map((ws) =>
        ws.id === updated.id ? updated : ws
      );
      setSavedWorksheets(nextSaved);
      saveWorksheets(nextSaved);
    }
  }

  function handleGradeChange(nextGrade: GradeLevel) {
    setGrade(nextGrade);
    setSelectedUnits([]);
  }

  function handleFieldChange(nextField: ScienceField) {
    setField(nextField);
    setSelectedUnits([]);
  }

  function handlePurposeChange(nextPurpose: ExamPurpose) {
    setPurpose(nextPurpose);
    const preset = EXAM_PURPOSE_OPTIONS.find((p) => p.value === nextPurpose);
    if (preset) {
      setDifficulty(preset.defaultDifficulty);
    }
  }

  function handleToggleUnit(unitName: string) {
    setSelectedUnits((prev) =>
      prev.includes(unitName) ? prev.filter((u) => u !== unitName) : [...prev, unitName]
    );
  }

  function handleToggleQuestionType(nextType: QuestionType) {
    setQuestionTypes((prev) => {
      if (prev.includes(nextType)) {
        if (prev.length === 1) return prev;
        return prev.filter((t) => t !== nextType);
      }
      return [...prev, nextType];
    });
  }

  function runGeneration(params: {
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
  }) {
    setIsGenerating(true);
    setGenerateError(null);
    setActionNotice(null);

    try {
      const data = generateLocalWorksheet(params);

      const finalTitle =
        params.title.trim() ||
        data.suggestedTitle ||
        `${formatGradeLabel(params.grade)} 理科 練習プリント`;

      const draftWorksheet: Worksheet = {
        id: `ws-${Date.now()}`,
        title: finalTitle,
        grade: params.grade,
        field: params.field,
        units: params.units,
        difficulty: params.difficulty,
        purpose: params.purpose,
        questionTypes: params.questionTypes,
        structure: data.structure === 'grouped' ? 'grouped' : 'flat',
        customFocus: params.customFocus.trim() || undefined,
        dateLabel: '',
        headerNote: '',
        createdAt: new Date().toISOString(),
        questions: data.questions,
        sections: data.sections,
      };

      const nextWorksheet = distribute100PointsToWorksheet(draftWorksheet);
      const qCount = getQuestionCount(nextWorksheet);
      const fallbackNote = data.usedFallbackScope
        ? '（該当範囲の収録数を超えたため、関連単元の問題も含めています）'
        : '';

      setActiveWorksheet(nextWorksheet);
      setSheetTab('worksheet');
      setNavTab('create');
      setIsBuilderOpen(false);
      setActionNotice(
        isGroupedWorksheet(nextWorksheet)
          ? `大問${nextWorksheet.sections!.length}題（計${qCount}問）のプリントを作成しました。各問題だけを編集・差し替えできます。${fallbackNote}`
          : `全${qCount}問のプリントを作成しました。各問題だけを編集・差し替えできます。${fallbackNote}`
      );
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : '問題の作成中にエラーが発生しました。'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handleGenerateClick() {
    void runGeneration({
      title,
      grade,
      field,
      units: selectedUnits,
      difficulty,
      purpose,
      structure,
      questionCount,
      sectionCount,
      subQuestionsPerSection,
      questionTypes,
      orderPreset,
      customFocus,
    });
  }

  function handleSelectPreset(preset: QuickPreset) {
    const inferredPurpose: ExamPurpose =
      preset.difficulty === 'advanced'
        ? 'entrance_exam'
        : preset.difficulty === 'basic'
          ? 'retest_followup'
          : 'regular_exam';
    setTitle(preset.title);
    setGrade(preset.grade);
    setField(preset.field);
    setSelectedUnits(preset.units);
    setDifficulty(preset.difficulty);
    setPurpose(inferredPurpose);
    setStructure('grouped');
    setSectionCount(2);
    setSubQuestionsPerSection(3);
    setQuestionTypes(preset.questionTypes);
    setOrderPreset('');
    setCustomFocus(preset.customFocus);
    void runGeneration({
      title: preset.title,
      grade: preset.grade,
      field: preset.field,
      units: preset.units,
      difficulty: preset.difficulty,
      purpose: inferredPurpose,
      structure: 'grouped',
      questionCount: preset.questionCount,
      sectionCount: 2,
      subQuestionsPerSection: 3,
      questionTypes: preset.questionTypes,
      orderPreset: '',
      customFocus: preset.customFocus,
    });
  }

  function handleSaveCurrentWorksheet() {
    if (!activeWorksheet) return;
    if (isCurrentSaved) {
      setActionNotice('このプリントはすでに保存されています。');
      return;
    }
    const next = [activeWorksheet, ...savedWorksheets];
    setSavedWorksheets(next);
    saveWorksheets(next);
    setActionNotice('プリントを「保存したプリント」に保存しました。');
  }

  function handleOpenSavedWorksheet(ws: Worksheet, tab: SheetTab) {
    setActiveWorksheet(ws);
    setSheetTab(tab);
    setNavTab('create');
  }

  function handleDeleteSavedWorksheet(id: string) {
    const next = savedWorksheets.filter((ws) => ws.id !== id);
    setSavedWorksheets(next);
    saveWorksheets(next);
    setActionNotice('プリントを削除しました。');
  }

  function handleExportSavedJson() {
    if (savedWorksheets.length === 0) {
      setActionNotice('書き出す保存プリントがまだありません。');
      return;
    }
    const fileName = exportWorksheetsJsonFile(savedWorksheets);
    setActionNotice(`保存プリントを書き出しました（${fileName}）`);
  }

  async function handleImportSavedJson(file: File) {
    try {
      const text = await file.text();
      const imported = parseImportedWorksheetsJson(text);
      const existingIds = new Set(savedWorksheets.map((ws) => ws.id));
      const merged = [
        ...imported.filter((ws) => !existingIds.has(ws.id)),
        ...savedWorksheets,
      ];
      const addedCount = merged.length - savedWorksheets.length;
      setSavedWorksheets(merged);
      saveWorksheets(merged);
      setActionNotice(
        addedCount > 0
          ? `${addedCount}件のプリントを読み込みました。`
          : 'すべてのプリントはすでに保存されています。'
      );
    } catch (err) {
      setActionNotice(
        err instanceof Error ? err.message : 'JSONファイルの読み込みに失敗しました。'
      );
    }
  }

  function handleUpdateMeta(
    patch: Partial<Pick<Worksheet, 'title' | 'headerNote' | 'dateLabel'>>
  ) {
    if (!activeWorksheet) return;
    syncActiveWorksheet({ ...activeWorksheet, ...patch });
  }

  function handleUpdateQuestion(updated: ScienceQuestion, sectionId?: string) {
    if (!activeWorksheet) return;
    if (sectionId && activeWorksheet.sections) {
      const sections = activeWorksheet.sections.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              subQuestions: sec.subQuestions.map((q) =>
                q.id === updated.id ? { ...updated, number: q.number } : q
              ),
            }
          : sec
      );
      syncActiveWorksheet({ ...activeWorksheet, sections });
      setActionNotice(`小問(${updated.number})の内容を更新しました。`);
      return;
    }
    const questions = activeWorksheet.questions.map((q) =>
      q.id === updated.id ? { ...updated, number: q.number } : q
    );
    syncActiveWorksheet({ ...activeWorksheet, questions });
    setActionNotice(`第${updated.number}問の内容を更新しました。`);
  }

  function handleMoveQuestion(
    id: string,
    direction: 'up' | 'down',
    sectionId?: string
  ) {
    if (!activeWorksheet) return;
    if (sectionId && activeWorksheet.sections) {
      const sections = activeWorksheet.sections.map((sec) => {
        if (sec.id !== sectionId) return sec;
        const idx = sec.subQuestions.findIndex((q) => q.id === id);
        if (idx === -1) return sec;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= sec.subQuestions.length) return sec;
        const list = [...sec.subQuestions];
        const [moved] = list.splice(idx, 1);
        list.splice(targetIdx, 0, moved);
        return {
          ...sec,
          subQuestions: list.map((q, i) => ({ ...q, number: i + 1 })),
        };
      });
      syncActiveWorksheet({ ...activeWorksheet, sections });
      return;
    }

    const idx = activeWorksheet.questions.findIndex((q) => q.id === id);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeWorksheet.questions.length) return;
    const list = [...activeWorksheet.questions];
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    syncActiveWorksheet({
      ...activeWorksheet,
      questions: list.map((q, i) => ({ ...q, number: i + 1 })),
    });
  }

  function handleDeleteQuestion(id: string, sectionId?: string) {
    if (!activeWorksheet) return;
    if (sectionId && activeWorksheet.sections) {
      const sections = activeWorksheet.sections.map((sec) => {
        if (sec.id !== sectionId || sec.subQuestions.length <= 1) return sec;
        return {
          ...sec,
          subQuestions: sec.subQuestions
            .filter((q) => q.id !== id)
            .map((q, i) => ({ ...q, number: i + 1 })),
        };
      });
      syncActiveWorksheet({ ...activeWorksheet, sections });
      setActionNotice('小問を削除し、番号を振り直しました。');
      return;
    }
    if (activeWorksheet.questions.length <= 1) return;
    const filtered = activeWorksheet.questions
      .filter((q) => q.id !== id)
      .map((q, i) => ({ ...q, number: i + 1 }));
    syncActiveWorksheet({ ...activeWorksheet, questions: filtered });
    setActionNotice('問題を削除し、番号を振り直しました。');
  }

  function handleUpdateSection(
    sectionId: string,
    patch: Partial<Pick<ScienceSection, 'title' | 'leadText'>>
  ) {
    if (!activeWorksheet?.sections) return;
    const sections = activeWorksheet.sections.map((sec) =>
      sec.id === sectionId ? { ...sec, ...patch } : sec
    );
    syncActiveWorksheet({ ...activeWorksheet, sections });
    setActionNotice('大問のリード文を更新しました。');
  }

  function handleMoveSection(sectionId: string, direction: 'up' | 'down') {
    if (!activeWorksheet?.sections) return;
    const idx = activeWorksheet.sections.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeWorksheet.sections.length) return;
    const list = [...activeWorksheet.sections];
    const [moved] = list.splice(idx, 1);
    list.splice(targetIdx, 0, moved);
    syncActiveWorksheet({
      ...activeWorksheet,
      sections: list.map((s, i) => ({ ...s, number: i + 1 })),
    });
  }

  function handleDeleteSection(sectionId: string) {
    if (!activeWorksheet?.sections || activeWorksheet.sections.length <= 1) return;
    const filtered = activeWorksheet.sections
      .filter((s) => s.id !== sectionId)
      .map((s, i) => ({ ...s, number: i + 1 }));
    syncActiveWorksheet({ ...activeWorksheet, sections: filtered });
    setActionNotice('大問を削除し、番号を振り直しました。');
  }

  function handleAutoDistributePoints() {
    if (!activeWorksheet) return;
    syncActiveWorksheet(distribute100PointsToWorksheet(activeWorksheet));
    setActionNotice('全問を合計100点に均等配分しました。');
  }

  function handleSwapQuestion(
    question: ScienceQuestion,
    action: SwapAction,
    customInstruction: string,
    sectionContext?: ScienceSection
  ) {
    if (!activeWorksheet) return;
    setReplacingId(question.id);
    try {
      const existingTexts = new Set<string>();
      if (activeWorksheet.sections && activeWorksheet.sections.length > 0) {
        for (const sec of activeWorksheet.sections) {
          for (const sq of sec.subQuestions) existingTexts.add(sq.question);
        }
      } else {
        for (const q of activeWorksheet.questions) existingTexts.add(q.question);
      }

      const replacement = swapLocalQuestion(
        question,
        action,
        customInstruction,
        existingTexts,
        sectionContext
      );
      if (!replacement) {
        throw new Error('差し替え候補の問題が見つかりませんでした。');
      }

      if (sectionContext && activeWorksheet.sections) {
        const sections = activeWorksheet.sections.map((sec) =>
          sec.id === sectionContext.id
            ? {
                ...sec,
                subQuestions: sec.subQuestions.map((q) =>
                  q.id === question.id
                    ? { ...replacement, number: q.number, points: q.points }
                    : q
                ),
              }
            : sec
        );
        syncActiveWorksheet({ ...activeWorksheet, sections });
        setActionNotice(`大問${sectionContext.number} の (${question.number}) を差し替えました。`);
        return;
      }

      const updatedQuestions = activeWorksheet.questions.map((q) =>
        q.id === question.id
          ? { ...replacement, number: q.number, points: q.points }
          : q
      );
      syncActiveWorksheet({ ...activeWorksheet, questions: updatedQuestions });
      setActionNotice(`第${question.number}問だけを差し替えました。`);
    } catch (err) {
      setActionNotice(
        err instanceof Error ? err.message : '問題の変更中にエラーが発生しました。'
      );
    } finally {
      setReplacingId(null);
    }
  }

  function handleRegenerateSection(section: ScienceSection) {
    if (!activeWorksheet?.sections) return;
    setReplacingSectionId(section.id);
    try {
      const usedTitles = new Set(activeWorksheet.sections.map((s) => s.title));
      const nextSec = regenerateLocalSection(
        section,
        usedTitles,
        activeWorksheet.questionTypes,
        activeWorksheet.difficulty
      );
      if (!nextSec) {
        throw new Error('差し替え候補の大問が見つかりませんでした。');
      }
      const sections = activeWorksheet.sections.map((sec) =>
        sec.id === section.id
          ? {
              ...nextSec,
              number: sec.number,
              subQuestions: nextSec.subQuestions.map((sq, idx) => ({
                ...sq,
                number: idx + 1,
                points: sec.subQuestions[idx]?.points ?? 10,
              })),
            }
          : sec
      );
      syncActiveWorksheet({ ...activeWorksheet, sections });
      setActionNotice(`大問${section.number}を新しいテーマに差し替えました。`);
    } catch (err) {
      setActionNotice(
        err instanceof Error ? err.message : '大問の差し替え中にエラーが発生しました。'
      );
    } finally {
      setReplacingSectionId(null);
    }
  }

  function handleAddSimilarQuestion(sectionId?: string) {
    if (!activeWorksheet) return;
    setIsAddingSimilar(true);
    try {
      const picked = pickLocalAdditionalQuestion(activeWorksheet, sectionId);
      if (!picked) {
        throw new Error('追加できる未収録の問題が見つかりませんでした。');
      }

      if (sectionId && activeWorksheet.sections) {
        const targetSec = activeWorksheet.sections.find((s) => s.id === sectionId);
        if (!targetSec) return;
        const seedQuestion =
          targetSec.subQuestions[targetSec.subQuestions.length - 1];
        const appended: ScienceQuestion = {
          ...picked,
          number: targetSec.subQuestions.length + 1,
          points: seedQuestion?.points ?? 10,
        };
        const sections = activeWorksheet.sections.map((s) =>
          s.id === sectionId
            ? { ...s, subQuestions: [...s.subQuestions, appended] }
            : s
        );
        syncActiveWorksheet({ ...activeWorksheet, sections });
        setActionNotice(`大問${targetSec.number}に (${appended.number}) を追加しました。`);
        return;
      }

      const seedQuestion =
        activeWorksheet.questions[activeWorksheet.questions.length - 1];
      const appended: ScienceQuestion = {
        ...picked,
        number: activeWorksheet.questions.length + 1,
        points: seedQuestion?.points ?? 10,
      };
      syncActiveWorksheet({
        ...activeWorksheet,
        questions: [...activeWorksheet.questions, appended],
      });
      setActionNotice(`第${appended.number}問を追加しました。`);
    } catch (err) {
      setActionNotice(
        err instanceof Error ? err.message : '問題の追加中にエラーが発生しました。'
      );
    } finally {
      setIsAddingSimilar(false);
    }
  }

  function handleAddBlankQuestion(sectionId?: string) {
    if (!activeWorksheet) return;
    if (sectionId && activeWorksheet.sections) {
      const targetSec = activeWorksheet.sections.find((s) => s.id === sectionId);
      if (!targetSec) return;
      const nextNum = targetSec.subQuestions.length + 1;
      const blank: ScienceQuestion = {
        id: `q-custom-${Date.now()}`,
        number: nextNum,
        grade: targetSec.grade,
        field: targetSec.field,
        unit: targetSec.unit,
        type: 'short_answer',
        difficulty: activeWorksheet.difficulty,
        question: 'ここに小問の本文を入力してください。',
        answer: '',
        unitLabel: '',
        hint: '',
        explanation: '',
        keyPoint: '',
        points: 10,
      };
      const sections = activeWorksheet.sections.map((s) =>
        s.id === sectionId
          ? { ...s, subQuestions: [...s.subQuestions, blank] }
          : s
      );
      syncActiveWorksheet({ ...activeWorksheet, sections });
      setActionNotice(`大問${targetSec.number}に空白の小問(${nextNum})を追加しました。`);
      return;
    }

    const fallbackField: QuestionField =
      activeWorksheet.field === 'all' ? 'physics' : activeWorksheet.field;
    const fallbackGrade =
      activeWorksheet.grade === 'all' ? '2' : activeWorksheet.grade;
    const nextNum = activeWorksheet.questions.length + 1;
    const blank: ScienceQuestion = {
      id: `q-custom-${Date.now()}`,
      number: nextNum,
      grade: fallbackGrade,
      field: fallbackField,
      unit: activeWorksheet.units[0] ?? '自由記述',
      type: 'short_answer',
      difficulty: activeWorksheet.difficulty,
      question: 'ここに問題文を入力してください。',
      answer: '',
      unitLabel: '',
      hint: '',
      explanation: '',
      keyPoint: '',
      points: 10,
    };
    syncActiveWorksheet({
      ...activeWorksheet,
      questions: [...activeWorksheet.questions, blank],
    });
    setActionNotice(
      `第${nextNum}問（空白）を追加しました。「編集」を押して内容を入力してください。`
    );
  }

  async function handleExportPdf() {
    if (!activeWorksheet) return;
    setIsExportingPdf(true);
    try {
      const fileName = await exportWorksheetPdf({
        worksheetTitle: activeWorksheet.title,
        scope: printScope,
        twoColumns: printSettings.columns === 2,
        worksheetEl: pdfWorksheetRef.current,
        answerSheetEl: pdfAnswerSheetRef.current,
        modelAnswersEl: pdfModelAnswersRef.current,
        explanationsEl: pdfExplanationsRef.current,
      });
      setActionNotice(`PDFファイルを出力しました（${fileName}）`);
    } catch (err) {
      console.error('PDF export failed:', err);
      setActionNotice(
        'PDF出力中にエラーが発生しました。「印刷」から「PDFに保存」をお試しください。'
      );
    } finally {
      setIsExportingPdf(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FB]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setNavTab('create')}
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            理科_問題作成ツール
          </button>

          <nav className="flex items-center gap-6 sm:gap-8 h-full">
            {(
              [
                { id: 'create', label: 'プリント作成' },
                { id: 'saved', label: '保存したプリント' },
              ] as const
            ).map((item) => {
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setNavTab(item.id)}
                  className={`h-full inline-flex items-center text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0F766E] text-[#0F172A] font-bold'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A] font-medium'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setGenerateError(null);
                setIsBuilderOpen(true);
              }}
              className="px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新規プリント作成</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {actionNotice && (
          <div
            role="status"
            className="no-print mb-5 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] px-4 py-2.5 text-xs font-medium text-[#0F766E] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {navTab === 'create' && (
          <div className="max-w-5xl mx-auto">
            {isGenerating && (
              <div className="no-print bg-white border border-[#E2E8F0] rounded-xl p-10 lg:p-16 text-center">
                <Loader2 className="w-8 h-8 text-[#0F766E] animate-spin mx-auto" />
                <p className="mt-4 font-display text-lg font-bold text-[#0F172A]">
                  配布用の理科プリントを作成しています…
                </p>
                <p className="mt-2 text-xs text-[#64748B]">
                  大問・小問・実験データ表・解答一覧・解説を整えています…
                </p>
              </div>
            )}

            {!isGenerating && !activeWorksheet && (
              <EmptyStage
                onOpenBuilder={() => {
                  setGenerateError(null);
                  setIsBuilderOpen(true);
                }}
                onSelectPreset={handleSelectPreset}
                isGenerating={isGenerating}
              />
            )}

            {!isGenerating && activeWorksheet && (
              <>
                <PrintToolbar
                  worksheet={activeWorksheet}
                  activeTab={sheetTab}
                  onTabChange={setSheetTab}
                  printScope={printScope}
                  onPrintScopeChange={setPrintScope}
                  settings={printSettings}
                  onSettingsChange={setPrintSettings}
                  isSaved={isCurrentSaved}
                  isExportingPdf={isExportingPdf}
                  onSave={handleSaveCurrentWorksheet}
                  onPrint={handlePrint}
                  onExportPdf={() => void handleExportPdf()}
                  onOpenBuilder={() => {
                    setGenerateError(null);
                    setIsBuilderOpen(true);
                  }}
                  onUpdateMeta={handleUpdateMeta}
                  onAutoDistributePoints={handleAutoDistributePoints}
                />

                {/* Screen editable A4 sheet preview */}
                <div className="no-print">
                  {sheetTab === 'worksheet' && (
                    <PrintableWorksheet
                      worksheet={activeWorksheet}
                      section="worksheet"
                      settings={printSettings}
                      editable
                      replacingId={replacingId}
                      replacingSectionId={replacingSectionId}
                      isAddingSimilar={isAddingSimilar}
                      onUpdateQuestion={handleUpdateQuestion}
                      onMoveQuestion={handleMoveQuestion}
                      onSwapQuestion={(q, action, custom, sec) =>
                        void handleSwapQuestion(q, action, custom, sec)
                      }
                      onDeleteQuestion={handleDeleteQuestion}
                      onAddSimilarQuestion={(sid) => void handleAddSimilarQuestion(sid)}
                      onAddBlankQuestion={handleAddBlankQuestion}
                      onUpdateSection={handleUpdateSection}
                      onMoveSection={handleMoveSection}
                      onRegenerateSection={(sec) => void handleRegenerateSection(sec)}
                      onDeleteSection={handleDeleteSection}
                    />
                  )}
                  {sheetTab === 'answer_sheet' && (
                    <AnswerSheet
                      worksheet={activeWorksheet}
                      variant="blank"
                      settings={printSettings}
                    />
                  )}
                  {sheetTab === 'model_answers' && (
                    <AnswerSheet
                      worksheet={activeWorksheet}
                      variant="model"
                      settings={printSettings}
                    />
                  )}
                  {sheetTab === 'explanations' && (
                    <PrintableWorksheet
                      worksheet={activeWorksheet}
                      section="explanations"
                      settings={printSettings}
                    />
                  )}
                </div>

                {/* Offscreen clean DOM containers for direct A4 PDF export */}
                <div
                  aria-hidden="true"
                  className="no-print pointer-events-none fixed left-0 top-0 -z-50 w-[794px] bg-white"
                >
                  <div ref={pdfWorksheetRef}>
                    <PrintableWorksheet
                      worksheet={activeWorksheet}
                      section="worksheet"
                      settings={printSettings}
                    />
                  </div>
                  <div ref={pdfAnswerSheetRef}>
                    <AnswerSheet
                      worksheet={activeWorksheet}
                      variant="blank"
                      settings={printSettings}
                    />
                  </div>
                  <div ref={pdfModelAnswersRef}>
                    <AnswerSheet
                      worksheet={activeWorksheet}
                      variant="model"
                      settings={printSettings}
                    />
                  </div>
                  <div ref={pdfExplanationsRef}>
                    <PrintableWorksheet
                      worksheet={activeWorksheet}
                      section="explanations"
                      settings={printSettings}
                    />
                  </div>
                </div>

                {/* Print-only output obeying printScope */}
                {(() => {
                  const incW =
                    printScope === 'all' ||
                    printScope === 'student' ||
                    printScope === 'worksheet';
                  const incA =
                    printScope === 'all' ||
                    printScope === 'student' ||
                    printScope === 'answer_sheet';
                  const incM =
                    printScope === 'all' ||
                    printScope === 'teacher' ||
                    printScope === 'model_answers';
                  const incE =
                    printScope === 'all' ||
                    printScope === 'teacher' ||
                    printScope === 'explanations';

                  return (
                    <>
                      {incW && (
                        <PrintableWorksheet
                          worksheet={activeWorksheet}
                          section="worksheet"
                          settings={printSettings}
                          isPrintOnly
                        />
                      )}
                      {incA && (
                        <AnswerSheet
                          worksheet={activeWorksheet}
                          variant="blank"
                          settings={printSettings}
                          isPrintOnly
                          pageBreakBefore={incW}
                        />
                      )}
                      {incM && (
                        <AnswerSheet
                          worksheet={activeWorksheet}
                          variant="model"
                          settings={printSettings}
                          isPrintOnly
                          pageBreakBefore={incW || incA}
                        />
                      )}
                      {incE && (
                        <PrintableWorksheet
                          worksheet={activeWorksheet}
                          section="explanations"
                          settings={printSettings}
                          isPrintOnly
                          pageBreakBefore={incW || incA || incM}
                        />
                      )}
                    </>
                  );
                })()}
              </>
            )}
          </div>
        )}

        {navTab === 'saved' && (
          <SavedLibraryView
            worksheets={savedWorksheets}
            onOpenWorksheet={handleOpenSavedWorksheet}
            onDeleteWorksheet={handleDeleteSavedWorksheet}
            onExportJson={handleExportSavedJson}
            onImportJson={(file) => void handleImportSavedJson(file)}
            onGoCreate={() => {
              setNavTab('create');
              setIsBuilderOpen(true);
            }}
          />
        )}
      </main>

      <BuilderModal
        open={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        title={title}
        onTitleChange={setTitle}
        grade={grade}
        onGradeChange={handleGradeChange}
        field={field}
        onFieldChange={handleFieldChange}
        selectedUnits={selectedUnits}
        onToggleUnit={handleToggleUnit}
        onClearUnits={() => setSelectedUnits([])}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
        purpose={purpose}
        onPurposeChange={handlePurposeChange}
        structure={structure}
        onStructureChange={setStructure}
        questionCount={questionCount}
        onQuestionCountChange={setQuestionCount}
        sectionCount={sectionCount}
        onSectionCountChange={setSectionCount}
        subQuestionsPerSection={subQuestionsPerSection}
        onSubQuestionsPerSectionChange={setSubQuestionsPerSection}
        questionTypes={questionTypes}
        onToggleQuestionType={handleToggleQuestionType}
        orderPreset={orderPreset}
        onOrderPresetChange={setOrderPreset}
        customFocus={customFocus}
        onCustomFocusChange={setCustomFocus}
        isGenerating={isGenerating}
        onGenerate={handleGenerateClick}
        error={generateError}
      />
    </div>
  );
}
