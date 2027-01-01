import { Check, RefreshCw, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FIELD_META, FIELD_OPTIONS } from '../data/curriculum';
import type { ScienceField, ScienceSection } from '../types';
import { listSectionSwapCandidates } from '../utils/localGenerator';

interface SectionSwapMenuProps {
  section: ScienceSection;
  usedTitles: Set<string>;
  onSelect: (template: ScienceSection) => void;
  onClose: () => void;
}

export function SectionSwapMenu({
  section,
  usedTitles,
  onSelect,
  onClose,
}: SectionSwapMenuProps) {
  const [fieldFilter, setFieldFilter] = useState<ScienceField>('all');
  const [keyword, setKeyword] = useState('');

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

  const candidates = useMemo(
    () =>
      listSectionSwapCandidates({
        section,
        usedTitles,
        fieldFilter,
        keyword,
      }),
    [section, usedTitles, fieldFilter, keyword]
  );

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="section-swap-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-3 bg-[#F8FAFC]">
          <div className="min-w-0">
            <h3
              id="section-swap-title"
              className="text-base font-bold text-[#0F172A] flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>大問{section.number} の入れ替え候補を選択</span>
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              現在：{section.title}（小問{section.subQuestions.length}問）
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

        <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-white grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2.5 text-xs">
          <label className="block">
            <span className="block text-[11px] font-bold text-[#475569] mb-1">
              分野で絞り込み
            </span>
            <select
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value as ScienceField)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              {FIELD_OPTIONS.map((opt) => (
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
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="例：光合成 / オーム / 融合 / 火山"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>
          </label>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3.5 bg-[#F8FAFC] space-y-2.5">
          {candidates.length === 0 ? (
            <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-6 text-center text-xs text-[#475569]">
              条件に一致する大問候補がありません。分野やキーワードを変更してください。
            </div>
          ) : (
            candidates.map((entry) => {
              const sec = entry.section;
              const fieldMeta = FIELD_META[sec.field];
              return (
                <div
                  key={sec.id}
                  className={`bg-white border rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-start gap-3 ${
                    entry.alreadyUsed
                      ? 'border-[#E2E8F0] opacity-75'
                      : 'border-[#CBD5E1] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#334155] font-bold">
                        中{sec.grade}
                      </span>
                      <span className={`font-bold ${fieldMeta.textClass}`}>
                        {fieldMeta.label}
                      </span>
                      <span className="text-[#475569]">{sec.unit}</span>
                      <span className="px-1.5 py-0.5 rounded border border-[#CBD5E1] text-[#334155]">
                        小問{sec.subQuestions.length}問
                      </span>
                      {sec.isCrossCurricular && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] font-bold">
                          横断・融合
                        </span>
                      )}
                      {entry.alreadyUsed && (
                        <span className="px-1.5 py-0.5 rounded bg-[#E2E8F0] text-[#334155] font-bold">
                          使用中
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#0F172A]">{sec.title}</p>
                    <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                      {sec.leadText}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelect(sec)}
                    className="sm:mt-1 shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>この大問にする</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#E2E8F0] bg-white flex items-center justify-between text-xs text-[#64748B]">
          <span>候補 {candidates.length} 件</span>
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
