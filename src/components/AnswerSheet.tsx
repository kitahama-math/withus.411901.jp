import {
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
  formatPurposeLabel,
} from '../data/curriculum';
import type { PrintSettings, ScienceQuestion, Worksheet } from '../types';
import { getQuestionCount, getTotalPoints, isGroupedWorksheet } from '../utils/storage';

interface AnswerSheetProps {
  worksheet: Worksheet;
  variant: 'blank' | 'model';
  settings: PrintSettings;
  isPrintOnly?: boolean;
  pageBreakBefore?: boolean;
}

function getBoxHeightClass(
  q: ScienceQuestion,
  density: PrintSettings['density']
): string {
  if (q.type === 'descriptive') {
    return density === 'compact'
      ? 'min-h-[68px]'
      : density === 'spacious'
        ? 'min-h-[112px]'
        : 'min-h-[88px]';
  }
  if (q.type === 'calculation') {
    return density === 'compact'
      ? 'min-h-[46px]'
      : density === 'spacious'
        ? 'min-h-[64px]'
        : 'min-h-[54px]';
  }
  return density === 'compact'
    ? 'min-h-[38px]'
    : density === 'spacious'
      ? 'min-h-[52px]'
      : 'min-h-[44px]';
}

function formatModelText(q: ScienceQuestion): string {
  if (q.type === 'multiple_choice') {
    // Show concise choice letter if prefixed like "ア. ..." so it matches quick test grading,
    // plus the choice text on wide boxes
    return q.answer;
  }
  return q.answer;
}

export function AnswerSheet({
  worksheet,
  variant,
  settings,
  isPrintOnly = false,
  pageBreakBefore = false,
}: AnswerSheetProps) {
  const isModel = variant === 'model';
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
  const sheetLabel = isModel ? '模範解答' : '解答用紙';

  const renderAnswerRow = (q: ScienceQuestion, label: string) => {
    const heightClass = getBoxHeightClass(q, settings.density);
    const hasUnit = Boolean(q.unitLabel) && q.type !== 'multiple_choice' && q.type !== 'descriptive';
    const isWide = q.type === 'descriptive';

    return (
      <div
        key={q.id}
        className={`flex items-stretch border border-[#0F172A] -mt-px first:mt-0 ${
          isWide ? 'flex-col sm:flex-row' : 'flex-row'
        }`}
      >
        {/* Question number cell */}
        <div
          className={`bg-[#F8FAFC] border-[#0F172A] px-2.5 py-2 flex flex-col items-center justify-center shrink-0 tabular-nums ${
            isWide
              ? 'sm:w-16 border-b sm:border-b-0 sm:border-r'
              : 'w-16 border-r'
          }`}
        >
          <span className="font-mono font-bold text-xs text-[#0F172A] whitespace-nowrap">
            {label}
          </span>
          {settings.showPoints && typeof q.points === 'number' && (
            <span className="mt-0.5 text-[9.5px] text-[#475569] font-mono whitespace-nowrap">
              {q.points}点
            </span>
          )}
        </div>

        {/* Answer writing cell (exact same dimensions for blank & model!) */}
        <div
          className={`flex-1 min-w-0 px-3 py-2 flex items-center justify-between gap-3 ${heightClass} ${
            isModel ? 'bg-[#FFFDFD]' : 'bg-white'
          }`}
        >
          <div className="flex-1 min-w-0">
            {isModel ? (
              <div>
                <p
                  className={`font-bold text-[#B91C1C] leading-snug whitespace-pre-wrap ${
                    q.type === 'descriptive' ? 'text-[12.5px]' : 'text-[14px]'
                  }`}
                >
                  {formatModelText(q)}
                  {hasUnit && q.unitLabel && !q.answer.includes(q.unitLabel)
                    ? ` ${q.unitLabel}`
                    : ''}
                </p>
                {q.type === 'descriptive' && q.rubricPoints && q.rubricPoints.length > 0 && (
                  <p className="mt-1 text-[10px] text-[#475569] leading-snug">
                    採点要素：{q.rubricPoints.join(' ／ ')}
                  </p>
                )}
                {q.acceptedAnswers && q.acceptedAnswers.length > 0 && q.type !== 'multiple_choice' && (
                  <p className="mt-0.5 text-[9.5px] text-[#64748B]">
                    別解可：{q.acceptedAnswers.join('、')}
                  </p>
                )}
              </div>
            ) : (
              <div className="w-full h-full flex items-end justify-end">
                {q.type === 'calculation' && (
                  <span className="mr-auto self-start text-[9.5px] text-[#94A3B8]">
                    計算・途中の式も記入
                  </span>
                )}
              </div>
            )}
          </div>

          {hasUnit && !isModel && (
            <span className="font-mono text-xs text-[#0F172A] shrink-0 self-end pb-0.5">
              {q.unitLabel}
            </span>
          )}
        </div>

        {/* Tiny teacher grading check box (aligned for fast scoring) */}
        <div
          className={`w-12 border-l border-[#0F172A] flex items-center justify-center shrink-0 text-[10px] ${
            isModel ? 'bg-[#FEF2F2] text-[#B91C1C] font-bold' : 'bg-white text-[#94A3B8]'
          }`}
        >
          {isModel ? '◎' : ''}
        </div>
      </div>
    );
  };

  return (
    <section
      className={`print-sheet bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 lg:p-10 ${
        isPrintOnly ? 'print-only' : ''
      } ${pageBreakBefore ? 'print-page-break' : ''}`}
    >
      {/* Matching test header for Answer Sheet & Model Answer Key */}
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
              <span
                className={`text-sm font-bold px-2.5 py-0.5 border ${
                  isModel
                    ? 'border-[#B91C1C] text-[#B91C1C] bg-[#FEF2F2]'
                    : 'border-[#0F172A] text-[#0F172A] bg-[#F8FAFC]'
                }`}
              >
                {sheetLabel}
              </span>
            </div>
            {!isModel && (
              <p className="mt-1.5 text-[11px] text-[#334155]">
                ※問題用紙の指示に従い、枠内に大きく丁寧に記入すること。
              </p>
            )}
            {isModel && (
              <p className="mt-1.5 text-[11px] text-[#B91C1C]">
                ※生徒の解答用紙と同じ配置です。重ねたり横に並べたりして採点してください。
              </p>
            )}
          </div>

          <div
            className={`flex items-stretch border shrink-0 ${
              isModel ? 'border-[#B91C1C]' : 'border-[#0F172A]'
            }`}
          >
            <div
              className={`px-3.5 py-1.5 border-r flex items-center text-xs font-bold ${
                isModel
                  ? 'border-[#B91C1C] text-[#B91C1C] bg-[#FEF2F2]'
                  : 'border-[#0F172A] text-[#0F172A]'
              }`}
            >
              {isModel ? '満点' : '得点'}
            </div>
            <div
              className={`px-5 py-1.5 flex items-baseline gap-1 font-mono tabular-nums text-sm font-bold ${
                isModel ? 'text-[#B91C1C]' : 'text-[#0F172A]'
              }`}
            >
              {isModel ? (
                <span>{settings.showPoints && totalPoints > 0 ? `${totalPoints}点` : '100点'}</span>
              ) : (
                <>
                  <span className="inline-block w-10 text-right border-b border-dotted border-[#64748B]">
                    &nbsp;
                  </span>
                  <span>/ {settings.showPoints && totalPoints > 0 ? totalPoints : '100'}</span>
                </>
              )}
            </div>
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
            <span className="inline-block w-44 sm:w-56 border-b border-[#334155]">
              {isModel ? <span className="text-[#B91C1C] font-bold">模範解答</span> : <>&nbsp;</>}
            </span>
          </span>
        </div>
      </header>

      {/* Answer boxes matching exact structure */}
      {grouped && worksheet.sections ? (
        <ol className="mt-5 space-y-5">
          {worksheet.sections.map((sec) => {
            const secPoints = sec.subQuestions.reduce(
              (sum, q) => sum + (typeof q.points === 'number' ? q.points : 0),
              0
            );
            return (
              <li key={sec.id} className="worksheet-item">
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-[#0F172A] border border-[#0F172A] w-6 h-6 flex items-center justify-center tabular-nums">
                      {sec.number}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A]">
                      {sec.title}
                    </span>
                    <span className="text-[10.5px] text-[#64748B]">
                      （{sec.unit}）
                    </span>
                  </div>
                  {settings.showPoints && secPoints > 0 && (
                    <span className="text-[11px] font-mono text-[#475569] tabular-nums">
                      小計 {secPoints}点
                    </span>
                  )}
                </div>

                <div>
                  {sec.subQuestions.map((q) => renderAnswerRow(q, `(${q.number})`))}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <ol className="mt-5">
          <li className="worksheet-item">
            {worksheet.questions.map((q) => renderAnswerRow(q, `[${q.number}]`))}
          </li>
        </ol>
      )}

      <footer className="mt-6 pt-2 border-t border-[#CBD5E1] flex items-center justify-between text-[9.5px] text-[#475569]">
        <span>{worksheet.title}</span>
        <span>{sheetLabel}</span>
      </footer>
    </section>
  );
}
