import { Loader2, Sparkles, X } from 'lucide-react';
import { useEffect } from 'react';
import {
  CURRICULUM_UNITS,
  DIFFICULTY_OPTIONS,
  EXAM_PURPOSE_OPTIONS,
  FIELD_META,
  FIELD_OPTIONS,
  GRADE_OPTIONS,
  ORDER_PRESET_OPTIONS,
  QUESTION_COUNT_OPTIONS,
  QUESTION_TYPE_OPTIONS,
  SECTION_COUNT_OPTIONS,
  SUB_QUESTION_COUNT_OPTIONS,
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
  formatPurposeLabel,
} from '../data/curriculum';
import type {
  DifficultyLevel,
  ExamPurpose,
  GradeLevel,
  QuestionStructure,
  QuestionType,
  ScienceField,
} from '../types';

interface BuilderModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  onTitleChange: (value: string) => void;
  grade: GradeLevel;
  onGradeChange: (value: GradeLevel) => void;
  field: ScienceField;
  onFieldChange: (value: ScienceField) => void;
  selectedUnits: string[];
  onToggleUnit: (unitName: string) => void;
  onClearUnits: () => void;
  difficulty: DifficultyLevel;
  onDifficultyChange: (value: DifficultyLevel) => void;
  purpose: ExamPurpose;
  onPurposeChange: (value: ExamPurpose) => void;
  structure: QuestionStructure;
  onStructureChange: (value: QuestionStructure) => void;
  questionCount: number;
  onQuestionCountChange: (value: number) => void;
  sectionCount: number;
  onSectionCountChange: (value: number) => void;
  subQuestionsPerSection: number;
  onSubQuestionsPerSectionChange: (value: number) => void;
  questionTypes: QuestionType[];
  onToggleQuestionType: (value: QuestionType) => void;
  orderPreset: string;
  onOrderPresetChange: (value: string) => void;
  customFocus: string;
  onCustomFocusChange: (value: string) => void;
  includeDiagrams: boolean;
  onIncludeDiagramsChange: (value: boolean) => void;
  autoBalance: boolean;
  onAutoBalanceChange: (value: boolean) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  error: string | null;
}

export function BuilderModal({
  open,
  onClose,
  title,
  onTitleChange,
  grade,
  onGradeChange,
  field,
  onFieldChange,
  selectedUnits,
  onToggleUnit,
  onClearUnits,
  difficulty,
  onDifficultyChange,
  purpose,
  onPurposeChange,
  structure,
  onStructureChange,
  questionCount,
  onQuestionCountChange,
  sectionCount,
  onSectionCountChange,
  subQuestionsPerSection,
  onSubQuestionsPerSectionChange,
  questionTypes,
  onToggleQuestionType,
  orderPreset,
  onOrderPresetChange,
  customFocus,
  onCustomFocusChange,
  includeDiagrams,
  onIncludeDiagramsChange,
  autoBalance,
  onAutoBalanceChange,
  isGenerating,
  onGenerate,
  error,
}: BuilderModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, isGenerating, onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const availableUnits = CURRICULUM_UNITS.filter((unit) => {
    const matchGrade = grade === 'all' || unit.grade === grade;
    const matchField = field === 'all' || unit.field === field;
    return matchGrade && matchField;
  });

  const totalCountLabel =
    structure === 'grouped'
      ? `大問${sectionCount} × 小問${subQuestionsPerSection}（計${sectionCount * subQuestionsPerSection}問）`
      : `全${questionCount}問`;

  const summaryText = [
    formatPurposeLabel(purpose),
    formatGradeLabel(grade),
    formatFieldLabel(field),
    selectedUnits.length > 0 ? `単元 ${selectedUnits.length}件` : '単元おまかせ',
    formatDifficultyLabel(difficulty),
    totalCountLabel,
  ].join(' · ');

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="builder-modal-title"
      onClick={() => {
        if (!isGenerating) onClose();
      }}
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2
              id="builder-modal-title"
              className="font-display text-lg font-bold text-[#0F172A] tracking-tight"
            >
              出題条件・範囲の選択
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              大問構成・問題数・オーダーを指定して、A4配布プリントを作成します
            </p>
          </div>
          <button
            type="button"
            disabled={isGenerating}
            onClick={onClose}
            aria-label="閉じる"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Purpose selector */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                問題作成の目的
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {EXAM_PURPOSE_OPTIONS.map((opt) => {
                  const active = purpose === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onPurposeChange(opt.value)}
                      className={`py-2 px-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F172A]'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                      }`}
                    >
                      <span
                        className={`block text-xs whitespace-nowrap ${
                          active ? 'font-bold text-[#0F766E]' : 'font-medium'
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="block text-[10px] text-[#64748B] whitespace-nowrap mt-0.5">
                        {opt.note}
                      </span>
                    </button>
                  );
                })}
              </div>
              {purpose === 'entrance_exam' && (
                <p className="mt-1.5 text-[11px] text-[#0F766E] leading-snug">
                  「全学年・全分野」に自動設定し、学年横断・分野融合の総合問題と複数分野のバランス出題を優先します。
                </p>
              )}
            </div>

            {/* Structure selector */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                問題構成
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                <button
                  type="button"
                  onClick={() => onStructureChange('grouped')}
                  className={`py-2 px-2 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    structure === 'grouped'
                      ? 'bg-white text-[#0F172A] shadow-xs font-bold'
                      : 'text-[#475569] hover:text-[#0F172A] font-medium'
                  }`}
                >
                  大問＋小問（テスト形式）
                </button>
                <button
                  type="button"
                  onClick={() => onStructureChange('flat')}
                  className={`py-2 px-2 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    structure === 'flat'
                      ? 'bg-white text-[#0F172A] shadow-xs font-bold'
                      : 'text-[#475569] hover:text-[#0F172A] font-medium'
                  }`}
                >
                  1問ずつ並べる
                </button>
              </div>
            </div>

            {/* Grade */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                対象学年
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                {GRADE_OPTIONS.map((opt) => {
                  const active = grade === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onGradeChange(opt.value)}
                      className={`py-2 px-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#0F172A] shadow-xs font-bold'
                          : 'text-[#475569] hover:text-[#0F172A] font-medium'
                      }`}
                    >
                      {opt.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                理科の分野
              </label>
              <div className="grid grid-cols-5 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                {FIELD_OPTIONS.map((opt) => {
                  const active = field === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onFieldChange(opt.value)}
                      className={`py-2 px-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#0F172A] shadow-xs font-bold'
                          : 'text-[#475569] hover:text-[#0F172A] font-medium'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Counts: Select OR Direct Input */}
            {structure === 'grouped' ? (
              <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#334155]">大問の数</span>
                    <div className="flex items-center gap-1 text-xs text-[#475569]">
                      <span>直接入力</span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={sectionCount}
                        onChange={(e) => {
                          const v = Math.min(Math.max(Number(e.target.value) || 1, 1), 8);
                          onSectionCountChange(v);
                        }}
                        className="w-14 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-center font-mono tabular-nums"
                      />
                      <span>題</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 p-0.5 bg-[#E2E8F0]/70 rounded-md">
                    {SECTION_COUNT_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onSectionCountChange(n)}
                        className={`py-1.5 text-xs rounded transition-colors tabular-nums cursor-pointer ${
                          sectionCount === n
                            ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {n}題
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-[#334155]">各大問の小問数</span>
                    <div className="flex items-center gap-1 text-xs text-[#475569]">
                      <span>直接入力</span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={subQuestionsPerSection}
                        onChange={(e) => {
                          const v = Math.min(Math.max(Number(e.target.value) || 1, 1), 8);
                          onSubQuestionsPerSectionChange(v);
                        }}
                        className="w-14 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-center font-mono tabular-nums"
                      />
                      <span>問</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1 p-0.5 bg-[#E2E8F0]/70 rounded-md">
                    {SUB_QUESTION_COUNT_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => onSubQuestionsPerSectionChange(n)}
                        className={`py-1.5 text-xs rounded transition-colors tabular-nums cursor-pointer ${
                          subQuestionsPerSection === n
                            ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {n}問
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#334155]">問題数</label>
                  <div className="flex items-center gap-1 text-xs text-[#475569]">
                    <span>直接入力</span>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={questionCount}
                      onChange={(e) => {
                        const v = Math.min(Math.max(Number(e.target.value) || 1, 1), 30);
                        onQuestionCountChange(v);
                      }}
                      className="w-16 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-center font-mono tabular-nums"
                    />
                    <span>問</span>
                  </div>
                </div>
                <div className="grid grid-cols-6 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                  {QUESTION_COUNT_OPTIONS.map((count) => {
                    const active = questionCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => onQuestionCountChange(count)}
                        className={`py-2 px-1 text-xs rounded-md transition-colors tabular-nums whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-[#0F172A] shadow-xs font-bold'
                            : 'text-[#475569] hover:text-[#0F172A] font-medium'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Difficulty */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                難易度
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const active = difficulty === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onDifficultyChange(opt.value)}
                      className={`py-1.5 px-2 rounded-md transition-colors text-center cursor-pointer ${
                        active
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      <span className={`block text-xs whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                        {opt.label}
                      </span>
                      <span className="block text-[10px] text-[#64748B] whitespace-nowrap mt-0.5">
                        {opt.note}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question types */}
            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                含める出題形式（複数選択可）
              </label>
              <div className="grid grid-cols-2 gap-2">
                {QUESTION_TYPE_OPTIONS.map((opt) => {
                  const active = questionTypes.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onToggleQuestionType(opt.value)}
                      className={`py-2 px-3 rounded-lg border text-xs transition-colors text-left flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E] font-bold'
                          : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      <span className="text-[11px] shrink-0" aria-hidden="true">
                        {active ? '✓' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Include diagrams toggle */}
            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer hover:border-[#CBD5E1] transition-colors">
              <input
                type="checkbox"
                checked={includeDiagrams}
                onChange={(e) => onIncludeDiagramsChange(e.target.checked)}
                className="accent-[#0F766E] w-4 h-4 mt-0.5 shrink-0"
              />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-[#0F172A]">
                  問題に図を入れる（実験装置・グラフ・模式図）
                </span>
                <span className="block mt-0.5 text-[11px] text-[#64748B]">
                  単元に合わせた白黒印刷向けの図を自動で差し込みます（作成後に変更・画像追加も可能）
                </span>
              </span>
            </label>

            {/* Auto-balance question count toggle */}
            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer hover:border-[#CBD5E1] transition-colors">
              <input
                type="checkbox"
                checked={autoBalance}
                onChange={(e) => onAutoBalanceChange(e.target.checked)}
                className="accent-[#0F766E] w-4 h-4 mt-0.5 shrink-0"
              />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-[#0F172A]">
                  配点・余白に応じて問題数を自動調整する
                </span>
                <span className="block mt-0.5 text-[11px] text-[#64748B]">
                  100点で割り切りにくい問題数や問題数が少なすぎる場合、5・10・15・20問などへ自動で増やして整えます
                </span>
              </span>
            </label>
          </div>

          {/* Right Column */}
          <div className="flex flex-col space-y-4">
            <div className="flex-1 flex flex-col min-h-[220px]">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#334155]">
                  単元・範囲の指定（未選択ならおまかせ）
                </label>
                {selectedUnits.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearUnits}
                    className="text-xs text-[#64748B] hover:text-[#0F172A] cursor-pointer whitespace-nowrap"
                  >
                    選択解除
                  </button>
                )}
              </div>
              <div className="flex-1 max-h-60 md:max-h-64 overflow-y-auto border border-[#E2E8F0] rounded-lg divide-y divide-[#F1F5F9]">
                {availableUnits.map((unit) => {
                  const checked = selectedUnits.includes(unit.name);
                  const meta = FIELD_META[unit.field];
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onToggleUnit(unit.name)}
                      className={`w-full text-left px-3 py-2 transition-colors cursor-pointer flex items-start gap-2.5 ${
                        checked ? 'bg-[#F0FDFA]' : 'bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border shrink-0 flex items-center justify-center text-[10px] font-bold transition-colors ${
                          checked
                            ? 'bg-[#0F766E] border-[#0F766E] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {checked ? '✓' : ''}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-[#0F172A]">
                          {unit.name}
                        </span>
                        <span className="block mt-0.5 text-[11px] text-[#64748B] truncate">
                          中{unit.grade} · <span className={meta.textClass}>{meta.label}</span> · {unit.keywords}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dropdown Order Proposal */}
            <div>
              <label
                htmlFor="modal-order-preset"
                className="block text-xs font-bold text-[#334155] mb-1.5"
              >
                出題のオーダー（プルダウン提案）
              </label>
              <select
                id="modal-order-preset"
                value={orderPreset}
                onChange={(e) => onOrderPresetChange(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              >
                {ORDER_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-custom-focus"
                className="block text-xs font-bold text-[#334155] mb-1.5"
              >
                自由記入の要望（任意）
              </label>
              <textarea
                id="modal-custom-focus"
                rows={2}
                value={customFocus}
                onChange={(e) => onCustomFocusChange(e.target.value)}
                placeholder="例：グラフの読み取り問題や、酸化銅の還元実験を含めてください"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E] resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="modal-worksheet-title"
                className="block text-xs font-bold text-[#334155] mb-1.5"
              >
                プリントのタイトル（任意）
              </label>
              <input
                id="modal-worksheet-title"
                type="text"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="未入力の場合は自動で設定されます"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mx-6 mb-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#475569] tabular-nums">{summaryText}</p>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-xs font-medium text-[#334155] cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              キャンセル
            </button>
            <button
              type="button"
              disabled={isGenerating}
              onClick={onGenerate}
              className="px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] disabled:bg-[#94A3B8] text-white text-xs font-bold transition-colors inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>プリントを作成中…</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>問題用紙を作成する</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
