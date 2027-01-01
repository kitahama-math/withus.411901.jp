import { Check, RefreshCw, Search, Shuffle, Table2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  FIELD_META,
  formatDifficultyLabel,
  formatQuestionTypeShort,
  SWAP_ACTION_OPTIONS,
} from '../data/curriculum';
import type { ScienceQuestion, ScienceSection, SwapAction } from '../types';
import {
  listSwapQuestionCandidates,
  type SwapScope,
} from '../utils/localGenerator';

interface QuestionSwapMenuProps {
  label: string;
  question: ScienceQuestion;
  sectionContext?: ScienceSection;
  existingTexts: Set<string>;
  onSelect: (candidate: ScienceQuestion) => void;
  onClose: () => void;
}

const PAGE_SIZE = 12;

export function QuestionSwapMenu({
  label,
  question,
  sectionContext,
  existingTexts,
  onSelect,
  onClose,
}: QuestionSwapMenuProps) {
  const [selectedAction, setSelectedAction] = useState<SwapAction>('replace');
  const [scope, setScope] = useState<SwapScope>('same_field');
  const [keyword, setKeyword] = useState('');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [hideUsed, setHideUsed] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const allCandidates = useMemo(
    () =>
      listSwapQuestionCandidates({
        question,
        action: selectedAction,
        scope,
        keyword,
        existingTexts,
        sectionContext,
        shuffleSeed,
      }),
    [question, selectedAction, scope, keyword, existingTexts, sectionContext, shuffleSeed]
  );

  const filteredCandidates = useMemo(
    () => (hideUsed ? allCandidates.filter((c) => !c.alreadyUsed) : allCandidates),
    [allCandidates, hideUsed]
  );

  const visibleCandidates = filteredCandidates.slice(0, visibleCount);
  const hasMore = filteredCandidates.length > visibleCount;
  const unusedCount = useMemo(
    () => allCandidates.filter((c) => !c.alreadyUsed).length,
    [allCandidates]
  );

  function resetPagination() {
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-swap-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-3 bg-[#F8FAFC]">
          <div className="min-w-0">
            <h3
              id="question-swap-title"
              className="text-base font-bold text-[#0F172A] flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>{label} の入れ替え候補を選択</span>
            </h3>
            <p className="mt-1 text-xs text-[#64748B] line-clamp-2">
              現在：{question.question}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-white space-y-2.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr_1.15fr] gap-2.5">
            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                候補の範囲
              </span>
              <select
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as SwapScope);
                  resetPagination();
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
              >
                <option value="same_unit">同じ単元のみ</option>
                <option value="same_field">同じ分野（{FIELD_META[question.field].label}）</option>
                <option value="all">全分野から探す</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                条件・形式
              </span>
              <select
                value={selectedAction}
                onChange={(e) => {
                  setSelectedAction(e.target.value as SwapAction);
                  resetPagination();
                }}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
              >
                {SWAP_ACTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                キーワード検索
              </span>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => {
                    setKeyword(e.target.value);
                    resetPagination();
                  }}
                  placeholder="例：実験 / 密度 / 電池"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
                />
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-3 text-[11px] text-[#475569]">
              <span>
                候補 <strong className="text-[#0F172A] tabular-nums">{filteredCandidates.length}</strong> 件
                {filteredCandidates.length > 0 && (
                  <span className="text-[#64748B]">
                    （1〜{Math.min(visibleCount, filteredCandidates.length)}件を表示）
                  </span>
                )}
              </span>
              {allCandidates.length > unusedCount && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={hideUsed}
                    onChange={(e) => {
                      setHideUsed(e.target.checked);
                      resetPagination();
                    }}
                    className="rounded border-[#CBD5E1] text-[#0F766E] focus:ring-[#0F766E]"
                  />
                  <span>使用中の問題を隠す</span>
                </label>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setShuffleSeed((prev) => prev + 1);
                resetPagination();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[11px] font-bold text-[#334155] cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>候補をシャッフル</span>
            </button>
          </div>
        </div>

        {/* Candidate list */}
        <div className="flex-1 overflow-y-auto px-5 py-3.5 bg-[#F8FAFC] space-y-2.5">
          {visibleCandidates.length === 0 ? (
            <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-6 text-center space-y-3">
              <p className="text-sm font-bold text-[#334155]">
                現在の条件に一致する入れ替え候補がありません
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                {scope === 'same_unit' && (
                  <button
                    type="button"
                    onClick={() => {
                      setScope('same_field');
                      resetPagination();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#0F766E] text-[#0F766E] font-bold hover:bg-[#F0FDFA] cursor-pointer"
                  >
                    同じ分野に広げる
                  </button>
                )}
                {scope !== 'all' && (
                  <button
                    type="button"
                    onClick={() => {
                      setScope('all');
                      resetPagination();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#0F766E] text-[#0F766E] font-bold hover:bg-[#F0FDFA] cursor-pointer"
                  >
                    全分野から探す
                  </button>
                )}
                {selectedAction !== 'replace' && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAction('replace');
                      resetPagination();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    形式・難易度の条件を外す
                  </button>
                )}
                {keyword.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setKeyword('');
                      resetPagination();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    検索キーワードをクリア
                  </button>
                )}
              </div>
            </div>
          ) : (
            visibleCandidates.map((entry) => {
              const cand = entry.question;
              const fieldMeta = FIELD_META[cand.field];
              return (
                <div
                  key={`${cand.id}-${cand.question.slice(0, 12)}`}
                  className={`bg-white border rounded-xl p-3.5 transition-colors flex flex-col sm:flex-row sm:items-start gap-3 ${
                    entry.alreadyUsed
                      ? 'border-[#E2E8F0] opacity-75'
                      : 'border-[#CBD5E1] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#334155] font-bold">
                        中{cand.grade}
                      </span>
                      <span className={`font-bold ${fieldMeta.textClass}`}>
                        {fieldMeta.label}
                      </span>
                      <span className="text-[#475569]">{cand.unit}</span>
                      <span className="px-1.5 py-0.5 rounded border border-[#CBD5E1] text-[#334155]">
                        {formatQuestionTypeShort(cand.type)}
                      </span>
                      <span className="px-1.5 py-0.5 rounded border border-[#CBD5E1] text-[#334155]">
                        {formatDifficultyLabel(cand.difficulty)}
                      </span>
                      {cand.tableData && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-medium">
                          <Table2 className="w-3 h-3" />
                          表あり
                        </span>
                      )}
                      {entry.alreadyUsed && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-bold">
                          使用中
                        </span>
                      )}
                    </div>

                    <p className="text-[13px] leading-relaxed text-[#0F172A] whitespace-pre-wrap">
                      {cand.question}
                    </p>

                    {cand.choices && cand.choices.length > 0 && (
                      <p className="text-[11px] text-[#475569] line-clamp-2">
                        選択肢：{cand.choices.join(' ／ ')}
                      </p>
                    )}

                    <p className="text-[11px] text-[#0F766E] font-medium">
                      答：{cand.answer}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelect(cand)}
                    className="sm:mt-1 shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>この問題にする</span>
                  </button>
                </div>
              );
            })
          )}

          {hasMore && (
            <div className="pt-1 pb-1 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-xs font-bold text-[#0F172A] cursor-pointer"
              >
                さらに候補を表示（残り {filteredCandidates.length - visibleCount} 件）
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[#E2E8F0] bg-white flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-xs font-bold text-[#475569] cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
