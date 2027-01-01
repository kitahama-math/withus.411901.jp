import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FIELD_META,
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
  formatPurposeLabel,
} from '../data/curriculum';
import type {
  DiagramData,
  PrintSettings,
  ScienceQuestion,
  ScienceSection,
  Worksheet,
} from '../types';
import { getQuestionCount, getTotalPoints, isGroupedWorksheet } from '../utils/storage';
import { DataTable } from './DataTable';
import { DiagramEditorControl } from './DiagramEditorControl';
import { QuestionInlineEditor } from './QuestionInlineEditor';
import { QuestionSwapMenu } from './QuestionSwapMenu';
import { ScienceDiagram } from './ScienceDiagram';
import { SectionSwapMenu } from './SectionSwapMenu';

interface PrintableWorksheetProps {
  worksheet: Worksheet;
  section: 'worksheet' | 'explanations';
  settings: PrintSettings;
  editable?: boolean;
  isPrintOnly?: boolean;
  pageBreakBefore?: boolean;
  replacingId?: string | null;
  replacingSectionId?: string | null;
  isAddingSimilar?: boolean;
  onUpdateQuestion?: (updated: ScienceQuestion, sectionId?: string) => void;
  onMoveQuestion?: (id: string, direction: 'up' | 'down', sectionId?: string) => void;
  onSwapQuestion?: (
    question: ScienceQuestion,
    selectedCandidate: ScienceQuestion,
    sectionContext?: ScienceSection
  ) => void;
  onDeleteQuestion?: (id: string, sectionId?: string) => void;
  onAddSimilarQuestion?: (sectionId?: string) => void;
  onAddBlankQuestion?: (sectionId?: string) => void;
  onUpdateSection?: (
    sectionId: string,
    patch: Partial<Pick<ScienceSection, 'title' | 'leadText' | 'diagram'>>
  ) => void;
  onMoveSection?: (sectionId: string, direction: 'up' | 'down') => void;
  onRegenerateSection?: (
    targetSection: ScienceSection,
    selectedTemplate: ScienceSection
  ) => void;
  onDeleteSection?: (sectionId: string) => void;
}

const FONT_SIZE_CLASS = {
  sm: 'text-[12.5px] leading-[1.65]',
  md: 'text-[14px] leading-[1.78]',
  lg: 'text-[15.5px] leading-[1.88]',
} as const;

const DENSITY_PAD_CLASS = {
  compact: 'py-3',
  normal: 'py-5',
  spacious: 'py-7',
} as const;

const BRAND_LOGO_PATH = '/assets/aistudio/semi_symbol_tonchu_059dba29.png';

export function PrintableWorksheet({
  worksheet,
  section,
  settings,
  editable = false,
  isPrintOnly = false,
  pageBreakBefore = false,
  replacingId = null,
  replacingSectionId = null,
  isAddingSimilar = false,
  onUpdateQuestion,
  onMoveQuestion,
  onSwapQuestion,
  onDeleteQuestion,
  onAddSimilarQuestion,
  onAddBlankQuestion,
  onUpdateSection,
  onMoveSection,
  onRegenerateSection,
  onDeleteSection,
}: PrintableWorksheetProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [swappingId, setSwappingId] = useState<string | null>(null);
  const [swappingSectionId, setSwappingSectionId] = useState<string | null>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [sectionDraft, setSectionDraft] = useState<{
    title: string;
    leadText: string;
    diagram?: DiagramData;
  }>({
    title: '',
    leadText: '',
  });

  const existingQuestionTexts = useMemo(() => {
    const texts = new Set<string>();
    if (worksheet.sections && worksheet.sections.length > 0) {
      for (const sec of worksheet.sections) {
        for (const sq of sec.subQuestions) texts.add(sq.question);
      }
    } else {
      for (const q of worksheet.questions) texts.add(q.question);
    }
    return texts;
  }, [worksheet.questions, worksheet.sections]);

  const usedSectionTitles = useMemo(() => {
    return new Set((worksheet.sections ?? []).map((s) => s.title));
  }, [worksheet.sections]);

  const grouped = isGroupedWorksheet(worksheet);
  const totalPoints = getTotalPoints(worksheet);
  const qCount = getQuestionCount(worksheet);
  const countText = grouped
    ? `大問${worksheet.sections!.length}（計${qCount}問）`
    : `全${qCount}問`;
  const purposeLabel = formatPurposeLabel(worksheet.purpose);
  const subtitle = [
    purposeLabel,
    formatGradeLabel(worksheet.grade),
    formatFieldLabel(worksheet.field),
    formatDifficultyLabel(worksheet.difficulty),
    countText,
  ]
    .filter(Boolean)
    .join(' · ');
  const fontClass = FONT_SIZE_CLASS[settings.fontSize];
  const padClass = DENSITY_PAD_CLASS[settings.density];
  const useTwoCol = settings.columns === 2 && section === 'worksheet';

  function renderQuestionBody(
    q: ScienceQuestion,
    marker: string,
    parentSection?: ScienceSection,
    siblingIndex?: number,
    siblingLength?: number
  ) {
    const isEditing = editable && editingId === q.id;
    const isSwapping = editable && swappingId === q.id;
    const isBusy = replacingId === q.id;
    const sectionId = parentSection?.id;
    const displayLabel = parentSection
      ? `大問${parentSection.number} (${q.number})`
      : `第${q.number}問`;

    if (isEditing && onUpdateQuestion) {
      return (
        <QuestionInlineEditor
          question={q}
          onSave={(updated) => {
            onUpdateQuestion(updated, sectionId);
            setEditingId(null);
          }}
          onCancel={() => setEditingId(null)}
        />
      );
    }

    return (
      <div className={isBusy ? 'opacity-50 transition-opacity' : ''}>
        {editable && (
          <div className="no-print mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
            <span className="font-medium">
              {parentSection ? `小問 (${q.number})` : `第${q.number}問`}
              {settings.showPoints && typeof q.points === 'number' ? ` · ${q.points}点` : ''}
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSwappingId(null);
                  setEditingId(q.id);
                }}
                className="inline-flex items-center gap-1 hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3 h-3" />
                <span>編集</span>
              </button>
              {onSwapQuestion && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => {
                    setEditingId(null);
                    setSwappingSectionId(null);
                    setSwappingId((prev) => (prev === q.id ? null : q.id));
                  }}
                  className={`inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                    isSwapping ? 'text-[#0F766E] font-bold' : 'hover:text-[#0F766E]'
                  }`}
                >
                  <RefreshCw className={`w-3 h-3 ${isBusy ? 'animate-spin' : ''}`} />
                  <span>入れ替え</span>
                </button>
              )}
              {onMoveQuestion &&
                typeof siblingIndex === 'number' &&
                typeof siblingLength === 'number' && (
                  <>
                    <button
                      type="button"
                      disabled={siblingIndex === 0}
                      onClick={() => onMoveQuestion(q.id, 'up', sectionId)}
                      className="hover:text-[#0F172A] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      aria-label={`${displayLabel}を上へ移動`}
                      title="上へ移動"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={siblingIndex === siblingLength - 1}
                      onClick={() => onMoveQuestion(q.id, 'down', sectionId)}
                      className="hover:text-[#0F172A] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      aria-label={`${displayLabel}を下へ移動`}
                      title="下へ移動"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              {onDeleteQuestion &&
                typeof siblingLength === 'number' &&
                siblingLength > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteQuestion(q.id, sectionId)}
                    className="inline-flex items-center gap-1 hover:text-[#DC2626] cursor-pointer whitespace-nowrap"
                    aria-label={`${displayLabel}を削除`}
                    title="削除"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
            </div>
          </div>
        )}

        {isSwapping && onSwapQuestion && (
          <QuestionSwapMenu
            label={displayLabel}
            question={q}
            sectionContext={parentSection}
            existingTexts={existingQuestionTexts}
            onSelect={(candidate) => {
              onSwapQuestion(q, candidate, parentSection);
              setSwappingId(null);
            }}
            onClose={() => setSwappingId(null)}
          />
        )}

        <div className="flex items-start gap-2.5">
          <span className="font-mono font-bold text-[13px] text-[#0F172A] tabular-nums shrink-0 mt-0.5">
            {marker}
          </span>
          <div className="flex-1 min-w-0">
            {settings.showPoints && typeof q.points === 'number' && (
              <div className="flex items-baseline justify-end gap-2 mb-0.5">
                <span
                  className={`${editable ? 'hidden print:inline' : ''} ml-auto text-[10.5px] text-[#334155] tabular-nums shrink-0`}
                >
                  （{q.points}点）
                </span>
              </div>
            )}

            <p className={`${fontClass} text-[#0F172A] whitespace-pre-wrap`}>
              {q.question}
            </p>

            {settings.showDiagrams && q.diagram && (
              <ScienceDiagram diagram={q.diagram} />
            )}

            {q.tableData && <DataTable data={q.tableData} printMode />}

            {q.type === 'multiple_choice' && q.choices && (
              <div
                className={`mt-2 grid gap-x-5 gap-y-1 ${
                  useTwoCol ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                } ${fontClass} text-[#0F172A]`}
              >
                {q.choices.map((c, cIdx) => (
                  <div key={cIdx}>{c}</div>
                ))}
              </div>
            )}

            {settings.showHints && q.hint && (
              <p className="mt-2 text-[10.5px] text-[#475569] border border-dashed border-[#94A3B8] rounded px-2.5 py-1.5">
                ヒント：{q.hint}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---- WORKSHEET SECTION ----
  if (section === 'worksheet') {
    return (
      <section
        className={`print-sheet bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 lg:p-10 ${
          isPrintOnly ? 'print-only' : ''
        } ${pageBreakBefore ? 'print-page-break' : ''}`}
      >
        <header className="pb-4 border-b-2 border-[#0F172A] print-monochrome-border">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[#475569]">
                {subtitle}
                {worksheet.dateLabel ? ` · ${worksheet.dateLabel}` : ''}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
                  {worksheet.title}
                </h2>
                <span className="text-sm font-bold px-2.5 py-0.5 border border-[#0F172A] text-[#0F172A] bg-[#F8FAFC]">
                  問題用紙
                </span>
              </div>
              {worksheet.headerNote && (
                <p className="mt-1 text-xs text-[#334155]">{worksheet.headerNote}</p>
              )}
              <p className="mt-1.5 text-[11px] text-[#334155]">
                ※答えはすべて別紙の「解答用紙」に記入すること。
              </p>
            </div>

            <div className="flex flex-col items-end gap-2 shrink-0">
              <img
                src={BRAND_LOGO_PATH}
                alt="第一ゼミナール"
                className="h-12 sm:h-14 w-auto object-contain block"
              />
              {settings.headerStyle === 'test' && (
                <div className="flex items-stretch border border-[#0F172A]">
                  <div className="px-3.5 py-1.5 border-r border-[#0F172A] flex items-center text-xs font-bold text-[#0F172A]">
                    得点
                  </div>
                  <div className="px-5 py-1.5 flex items-baseline gap-1 font-mono tabular-nums text-sm text-[#0F172A]">
                    <span className="inline-block w-10 text-right border-b border-dotted border-[#64748B]">
                      &nbsp;
                    </span>
                    <span>/ {settings.showPoints && totalPoints > 0 ? totalPoints : '100'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-end gap-x-4 gap-y-2 text-xs text-[#0F172A]">
            {settings.headerStyle === 'handout' && (
              <span className="inline-flex items-baseline gap-1 mr-auto">
                <span>実施日</span>
                <span className="inline-block w-9 border-b border-[#334155]">&nbsp;</span>
                <span>月</span>
                <span className="inline-block w-9 border-b border-[#334155]">&nbsp;</span>
                <span>日</span>
              </span>
            )}
            <span className="inline-flex items-baseline gap-1">
              <span className="inline-block w-7 border-b border-[#334155]">&nbsp;</span>
              <span>年</span>
            </span>
            <span className="inline-flex items-baseline gap-1">
              <span className="inline-block w-7 border-b border-[#334155]">&nbsp;</span>
              <span>組</span>
            </span>
            <span className="inline-flex items-baseline gap-1">
              <span className="inline-block w-7 border-b border-[#334155]">&nbsp;</span>
              <span>番</span>
            </span>
            <span className="inline-flex items-baseline gap-2 ml-1">
              <span className="font-bold">氏名</span>
              <span className="inline-block w-44 sm:w-56 border-b border-[#334155]">&nbsp;</span>
            </span>
          </div>
        </header>

        {/* Grouped 大問構成 */}
        {grouped && worksheet.sections ? (
          <ol
            className={`mt-5 ${
              useTwoCol ? 'worksheet-columns-2' : 'space-y-8 divide-y divide-[#CBD5E1]'
            }`}
          >
            {worksheet.sections.map((sec, sIdx) => {
              const secBusy = replacingSectionId === sec.id;
              const isEditingSec = editable && editingSectionId === sec.id;

              return (
                <li
                  key={sec.id}
                  className={`${useTwoCol ? 'pb-5 mb-4 border-b border-[#CBD5E1]/70' : 'pt-6 first:pt-2'} ${
                    secBusy ? 'opacity-50' : ''
                  }`}
                >
                  {/* Editable section bar (hidden on print) */}
                  {editable && (
                    <div className="no-print mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569] pb-1.5 border-b border-[#F1F5F9]">
                      <span className="font-bold text-[#0F172A]">
                        大問{sec.number}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSectionId(sec.id);
                            setSectionDraft({
                              title: sec.title,
                              leadText: sec.leadText,
                              diagram: sec.diagram ? { ...sec.diagram } : undefined,
                            });
                          }}
                          className="inline-flex items-center gap-1 hover:text-[#0F766E] cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>リード文編集</span>
                        </button>
                        {onRegenerateSection && (
                          <button
                            type="button"
                            disabled={secBusy}
                            onClick={() => {
                              setSwappingId(null);
                              setEditingSectionId(null);
                              setSwappingSectionId((prev) => (prev === sec.id ? null : sec.id));
                            }}
                            className={`inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                              swappingSectionId === sec.id
                                ? 'text-[#0F766E] font-bold'
                                : 'hover:text-[#0F766E]'
                            }`}
                          >
                            <RefreshCw className={`w-3 h-3 ${secBusy ? 'animate-spin' : ''}`} />
                            <span>大問を入替</span>
                          </button>
                        )}
                        {onMoveSection && (
                          <>
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() => onMoveSection(sec.id, 'up')}
                              className="hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                              aria-label={`大問${sec.number}を上へ`}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === worksheet.sections!.length - 1}
                              onClick={() => onMoveSection(sec.id, 'down')}
                              className="hover:text-[#0F172A] disabled:opacity-30 cursor-pointer"
                              aria-label={`大問${sec.number}を下へ`}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {onDeleteSection && worksheet.sections!.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteSection(sec.id)}
                            className="hover:text-[#DC2626] cursor-pointer"
                            aria-label={`大問${sec.number}を削除`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {editable && swappingSectionId === sec.id && onRegenerateSection && (
                    <SectionSwapMenu
                      section={sec}
                      usedTitles={usedSectionTitles}
                      onSelect={(template) => {
                        onRegenerateSection(sec, template);
                        setSwappingSectionId(null);
                      }}
                      onClose={() => setSwappingSectionId(null)}
                    />
                  )}

                  {isEditingSec && onUpdateSection ? (
                    <div className="no-print mb-4 bg-[#F8FAFC] border border-[#0F766E]/40 rounded-lg p-3.5 space-y-2.5 text-xs">
                      <label className="block">
                        <span className="block font-bold text-[#475569] mb-1">大問テーマ</span>
                        <input
                          type="text"
                          value={sectionDraft.title}
                          onChange={(e) =>
                            setSectionDraft((p) => ({ ...p, title: e.target.value }))
                          }
                          className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5"
                        />
                      </label>
                      <label className="block">
                        <span className="block font-bold text-[#475569] mb-1">共通リード文</span>
                        <textarea
                          rows={3}
                          value={sectionDraft.leadText}
                          onChange={(e) =>
                            setSectionDraft((p) => ({ ...p, leadText: e.target.value }))
                          }
                          className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 leading-relaxed"
                        />
                      </label>
                      <DiagramEditorControl
                        value={sectionDraft.diagram}
                        onChange={(nextDiagram) =>
                          setSectionDraft((p) => ({ ...p, diagram: nextDiagram }))
                        }
                        title="大問の共通図（実験装置・グラフ・画像）"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingSectionId(null)}
                          className="px-3 py-1 rounded border border-[#CBD5E1] bg-white text-[#475569] cursor-pointer"
                        >
                          キャンセル
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateSection(sec.id, sectionDraft);
                            setEditingSectionId(null);
                          }}
                          className="px-3 py-1 rounded bg-[#0F766E] text-white font-bold cursor-pointer"
                        >
                          反映
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pdf-section-lead flex items-start gap-2.5">
                      <span className="font-mono font-bold text-base text-[#0F172A] border border-[#0F172A] w-7 h-7 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {sec.number}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={`${fontClass} text-[#0F172A] font-medium whitespace-pre-wrap`}>
                          {sec.leadText}
                        </p>
                        {settings.showDiagrams && sec.diagram && (
                          <ScienceDiagram diagram={sec.diagram} />
                        )}
                        {sec.tableData && <DataTable data={sec.tableData} printMode />}
                      </div>
                    </div>
                  )}

                  {/* Sub-questions (1), (2), (3)... */}
                  <div className="pdf-sub-list mt-4 pl-2 sm:pl-9 divide-y divide-[#E2E8F0]">
                    {sec.subQuestions.map((q, qi) => (
                      <div
                        key={q.id}
                        className={`pdf-sub-item worksheet-item ${padClass} first:pt-2 last:pb-1`}
                      >
                        {renderQuestionBody(
                          q,
                          `(${q.number})`,
                          sec,
                          qi,
                          sec.subQuestions.length
                        )}
                      </div>
                    ))}
                  </div>

                  {editable && (onAddSimilarQuestion || onAddBlankQuestion) && (
                    <div className="no-print mt-3 pl-9 flex flex-wrap items-center gap-3 text-[11px]">
                      {onAddSimilarQuestion && (
                        <button
                          type="button"
                          disabled={isAddingSimilar}
                          onClick={() => onAddSimilarQuestion(sec.id)}
                          className="inline-flex items-center gap-1 text-[#0F766E] font-bold hover:underline cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                          <span>この大問に小問を追加</span>
                        </button>
                      )}
                      {onAddBlankQuestion && (
                        <button
                          type="button"
                          onClick={() => onAddBlankQuestion(sec.id)}
                          className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>手動で小問を追加</span>
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          /* Flat [1], [2], [3] list */
          <ol
            className={`mt-5 ${
              useTwoCol ? 'worksheet-columns-2' : 'divide-y divide-[#CBD5E1]/70'
            }`}
          >
            {worksheet.questions.map((q, idx) => (
              <li
                key={q.id}
                className={`worksheet-item ${padClass} ${
                  useTwoCol ? 'border-b border-[#CBD5E1]/60 mb-1' : 'first:pt-2 last:pb-2'
                }`}
              >
                {renderQuestionBody(q, `[${q.number}]`, undefined, idx, worksheet.questions.length)}
              </li>
            ))}
          </ol>
        )}

        {editable && !grouped && (onAddSimilarQuestion || onAddBlankQuestion) && (
          <div className="no-print mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-3">
            {onAddSimilarQuestion && (
              <button
                type="button"
                disabled={isAddingSimilar}
                onClick={() => onAddSimilarQuestion()}
                className="px-3.5 py-2 rounded-lg border border-[#0F766E] bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingSimilar ? '問題を追加中…' : '問題集から1問追加'}</span>
              </button>
            )}
            {onAddBlankQuestion && (
              <button
                type="button"
                onClick={() => onAddBlankQuestion()}
                className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>自分で1問作成して追加</span>
              </button>
            )}
          </div>
        )}
      </section>
    );
  }

  // ---- ANSWER KEY & EXPLANATIONS SECTION ----
  const answerRows: { marker: string; unitLabelText: string; q: ScienceQuestion }[] = grouped
    ? worksheet.sections!.flatMap((sec) =>
        sec.subQuestions.map((q) => ({
          marker: `${sec.number} (${q.number})`,
          unitLabelText: sec.isCrossCurricular
            ? `中${q.grade} · ${FIELD_META[q.field].label} · ${q.unit}（横断）`
            : `中${q.grade} · ${FIELD_META[q.field].label} · ${q.unit}`,
          q,
        }))
      )
    : worksheet.questions.map((q) => ({
        marker: `[${q.number}]`,
        unitLabelText: `中${q.grade} · ${FIELD_META[q.field].label} · ${q.unit}`,
        q,
      }));

  return (
    <section
      className={`print-sheet bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 lg:p-10 ${
        isPrintOnly ? 'print-only' : ''
      } ${pageBreakBefore ? 'print-page-break' : ''}`}
    >
      <header className="pb-3.5 border-b-2 border-[#0F172A] print-monochrome-border">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-[#475569]">{subtitle} · 解答・解説</p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#0F172A] tracking-tight">
              {worksheet.title}（解答・解説）
            </h2>
          </div>
          <img
            src={BRAND_LOGO_PATH}
            alt="第一ゼミナール"
            className="h-12 sm:h-14 w-auto object-contain block shrink-0"
          />
        </div>
      </header>

      <div className="pdf-summary-table mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-xs sm:text-sm tabular-nums border border-[#1E293B]">
          <thead>
            <tr className="bg-[#F1F5F9]">
              <th className="w-20 px-2.5 py-2 border border-[#1E293B] text-center font-bold text-[#0F172A]">
                番号
              </th>
              {settings.showUnitMeta && (
                <th className="w-44 px-2.5 py-2 border border-[#1E293B] text-left font-bold text-[#0F172A]">
                  学年・分野・単元
                </th>
              )}
              {settings.showPoints && (
                <th className="w-16 px-2.5 py-2 border border-[#1E293B] text-center font-bold text-[#0F172A]">
                  配点
                </th>
              )}
              <th className="px-3 py-2 border border-[#1E293B] text-left font-bold text-[#0F172A]">
                模範解答
              </th>
            </tr>
          </thead>
          <tbody>
            {answerRows.map(({ marker, unitLabelText, q }) => (
              <tr key={q.id}>
                <td className="px-2.5 py-1.5 border border-[#1E293B] text-center font-mono font-bold text-[#0F172A] whitespace-nowrap">
                  {marker}
                </td>
                {settings.showUnitMeta && (
                  <td className="px-2.5 py-1.5 border border-[#1E293B] text-[11px] text-[#334155]">
                    {unitLabelText}
                  </td>
                )}
                {settings.showPoints && (
                  <td className="px-2.5 py-1.5 border border-[#1E293B] text-center font-mono text-xs text-[#334155]">
                    {typeof q.points === 'number' ? `${q.points}点` : '—'}
                  </td>
                )}
                <td className="px-3 py-1.5 border border-[#1E293B] font-bold text-[#0F172A]">
                  {q.answer}
                  {q.unitLabel && !q.answer.includes(q.unitLabel) ? ` ${q.unitLabel}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ol className="mt-5 divide-y divide-[#CBD5E1]/80">
        {answerRows.map(({ marker, unitLabelText, q }) => (
          <li key={q.id} className="worksheet-item py-3.5">
            <div className="flex items-start gap-2.5">
              <span className="font-mono font-bold text-xs text-[#0F172A] tabular-nums shrink-0 mt-0.5 whitespace-nowrap">
                {marker}
              </span>
              <div className="flex-1 min-w-0 space-y-1 text-[13px] leading-relaxed">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-[#0F172A]">
                    答：{q.answer}
                    {q.unitLabel && !q.answer.includes(q.unitLabel) ? ` ${q.unitLabel}` : ''}
                  </p>
                  {settings.showUnitMeta && (
                    <span className="text-[11px] text-[#475569]">
                      {unitLabelText}
                    </span>
                  )}
                </div>
                <p className="text-[#1E293B] whitespace-pre-wrap">{q.explanation}</p>
                <p className="text-[11.5px] text-[#334155]">
                  <span className="font-bold text-[#0F766E] mr-1.5">指導・確認ポイント</span>
                  {q.keyPoint}
                </p>
                {settings.showCommonMistake && q.commonMistake && (
                  <p className="text-[11.5px] text-[#475569]">
                    <span className="font-bold text-[#B45309] mr-1.5">つまずきやすい点</span>
                    {q.commonMistake}
                  </p>
                )}
                {q.type === 'descriptive' && q.rubricPoints && q.rubricPoints.length > 0 && (
                  <p className="text-[11.5px] text-[#334155]">
                    <span className="font-bold mr-1.5">採点基準</span>
                    {q.rubricPoints.join(' ／ ')}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
