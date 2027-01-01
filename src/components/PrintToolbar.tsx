import {
  Bookmark,
  BookmarkCheck,
  Download,
  Loader2,
  PlusCircle,
  Printer,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type {
  HeaderStyle,
  PrintColumns,
  PrintDensity,
  PrintFontSize,
  PrintScope,
  PrintSettings,
  SheetTab,
  Worksheet,
} from '../types';
import { getTotalPoints } from '../utils/storage';

export interface BalanceSuggestion {
  currentCount: number;
  targetCount: number;
  addCount: number;
  reason: string;
  pointSummary: string;
}

interface PrintToolbarProps {
  worksheet: Worksheet;
  activeTab: SheetTab;
  onTabChange: (tab: SheetTab) => void;
  printScope: PrintScope;
  onPrintScopeChange: (scope: PrintScope) => void;
  settings: PrintSettings;
  onSettingsChange: (next: PrintSettings) => void;
  isSaved: boolean;
  isExportingPdf: boolean;
  onSave: () => void;
  onPrint: () => void;
  onExportPdf: () => void;
  onOpenBuilder: () => void;
  onUpdateMeta: (patch: Partial<Pick<Worksheet, 'title' | 'headerNote' | 'dateLabel'>>) => void;
  onAutoDistributePoints: () => void;
  balanceSuggestion?: BalanceSuggestion | null;
  onAdjustQuestionCount?: (targetCount: number) => void;
}

const SHEET_TABS: { id: SheetTab; label: string }[] = [
  { id: 'worksheet', label: '問題用紙' },
  { id: 'answer_sheet', label: '解答用紙' },
  { id: 'model_answers', label: '模範解答' },
  { id: 'explanations', label: '解答・解説' },
];

export function PrintToolbar({
  worksheet,
  activeTab,
  onTabChange,
  printScope,
  onPrintScopeChange,
  settings,
  onSettingsChange,
  isSaved,
  isExportingPdf,
  onSave,
  onPrint,
  onExportPdf,
  onOpenBuilder,
  onUpdateMeta,
  onAutoDistributePoints,
  balanceSuggestion = null,
  onAdjustQuestionCount,
}: PrintToolbarProps) {
  const [showLayoutPanel, setShowLayoutPanel] = useState(false);
  const totalPoints = getTotalPoints(worksheet);

  return (
    <div className="no-print bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 mb-5 space-y-4">
      {/* Row 1: 4 Sheet tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-0.5 p-1 bg-[#F1F5F9] rounded-lg overflow-x-auto">
            {SHEET_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? tab.id === 'model_answers'
                      ? 'bg-white text-[#B91C1C] font-bold shadow-xs'
                      : 'bg-white text-[#0F172A] font-bold shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A] font-medium'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenBuilder}
            className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>条件・範囲を変更</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLayoutPanel((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              showLayoutPanel
                ? 'border-[#94A3B8] bg-[#F8FAFC] text-[#0F172A]'
                : 'border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>印刷体裁</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSave}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              isSaved
                ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155]'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>保存済み</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>保存</span>
              </>
            )}
          </button>

          <select
            aria-label="出力対象"
            value={printScope}
            onChange={(e) => onPrintScopeChange(e.target.value as PrintScope)}
            className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#334155] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25"
          >
            <option value="all">4点セット（問題・解答用紙・模範解答・解説）</option>
            <option value="student">生徒配布用（問題用紙＋解答用紙）</option>
            <option value="teacher">採点・解説用（模範解答＋解答・解説）</option>
            <option value="worksheet">問題用紙のみ</option>
            <option value="answer_sheet">解答用紙のみ</option>
            <option value="model_answers">模範解答のみ</option>
            <option value="explanations">解答・解説のみ</option>
          </select>

          <button
            type="button"
            disabled={isExportingPdf}
            onClick={onExportPdf}
            title={
              printScope === 'all' || printScope === 'student' || printScope === 'teacher'
                ? '各用紙を別々のPDFファイルにし、1つのフォルダ（ZIP）でダウンロードします'
                : '選択した用紙をPDFファイルでダウンロードします'
            }
            className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] disabled:bg-[#94A3B8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>PDF生成中…</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>
                  {printScope === 'all' || printScope === 'student' || printScope === 'teacher'
                    ? 'PDF一括出力'
                    : 'PDF出力'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>印刷</span>
          </button>
        </div>
      </div>

      {/* Balance adjustment suggestion bar */}
      {balanceSuggestion && onAdjustQuestionCount && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 rounded-lg border border-[#CCFBF1] bg-[#F0FDFA] text-xs text-[#115E59]">
          <span className="min-w-0 leading-snug">
            {balanceSuggestion.reason}：{balanceSuggestion.currentCount}問 →{' '}
            <strong className="font-bold text-[#0F766E]">
              {balanceSuggestion.targetCount}問（{balanceSuggestion.pointSummary}）
            </strong>
            にするとバランスよく整います
          </span>
          <button
            type="button"
            onClick={() => onAdjustQuestionCount(balanceSuggestion.targetCount)}
            className="px-3 py-1 rounded-md bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>＋{balanceSuggestion.addCount}問で調整</span>
          </button>
        </div>
      )}

      {/* Row 2: Layout settings */}
      {showLayoutPanel && (
        <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_0.7fr] gap-3">
            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                プリント見出し（タイトル）
              </span>
              <input
                type="text"
                value={worksheet.title}
                onChange={(e) => onUpdateMeta({ title: e.target.value })}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </label>
            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                備考・範囲メモ（任意）
              </span>
              <input
                type="text"
                value={worksheet.headerNote ?? ''}
                onChange={(e) => onUpdateMeta({ headerNote: e.target.value })}
                placeholder="例：範囲 教科書p.42〜51／試験時間 25分"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </label>
            <label className="block">
              <span className="block text-[11px] font-bold text-[#475569] mb-1">
                日付表示（任意）
              </span>
              <input
                type="text"
                value={worksheet.dateLabel ?? ''}
                onChange={(e) => onUpdateMeta({ dateLabel: e.target.value })}
                placeholder="例：2026年5月実施"
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#475569] whitespace-nowrap">問題段組</span>
              <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
                {([1, 2] as PrintColumns[]).map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, columns: col })}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer whitespace-nowrap ${
                      settings.columns === col
                        ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {col === 1 ? '1段組' : '2段組'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-[#475569] whitespace-nowrap">文字</span>
              <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
                {(
                  [
                    { value: 'sm', label: '小' },
                    { value: 'md', label: '標準' },
                    { value: 'lg', label: '大' },
                  ] as { value: PrintFontSize; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, fontSize: opt.value })}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer whitespace-nowrap ${
                      settings.fontSize === opt.value
                        ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-[#475569] whitespace-nowrap">余白</span>
              <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
                {(
                  [
                    { value: 'compact', label: '省紙' },
                    { value: 'normal', label: '標準' },
                    { value: 'spacious', label: '広め' },
                  ] as { value: PrintDensity; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, density: opt.value })}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer whitespace-nowrap ${
                      settings.density === opt.value
                        ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-[#475569] whitespace-nowrap">様式</span>
              <div className="flex items-center gap-0.5 p-0.5 bg-[#F1F5F9] rounded-md">
                {(
                  [
                    { value: 'test', label: 'テスト' },
                    { value: 'handout', label: '配布プリント' },
                  ] as { value: HeaderStyle; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onSettingsChange({ ...settings, headerStyle: opt.value })}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer whitespace-nowrap ${
                      settings.headerStyle === opt.value
                        ? 'bg-white text-[#0F172A] font-bold shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#334155]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={settings.showPoints}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, showPoints: e.target.checked })
                  }
                  className="accent-[#0F766E] w-3.5 h-3.5"
                />
                <span>配点表示（計 {totalPoints}点）</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={settings.showUnitMeta}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, showUnitMeta: e.target.checked })
                  }
                  className="accent-[#0F766E] w-3.5 h-3.5"
                />
                <span>解答・解説に分野・単元を表示</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={settings.showDiagrams}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, showDiagrams: e.target.checked })
                  }
                  className="accent-[#0F766E] w-3.5 h-3.5"
                />
                <span>図の表示</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={settings.showHints}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, showHints: e.target.checked })
                  }
                  className="accent-[#0F766E] w-3.5 h-3.5"
                />
                <span>問題用紙にヒント欄を印字</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={settings.showCommonMistake}
                  onChange={(e) =>
                    onSettingsChange({ ...settings, showCommonMistake: e.target.checked })
                  }
                  className="accent-[#0F766E] w-3.5 h-3.5"
                />
                <span>解説につまずき点を表示</span>
              </label>
            </div>

            {settings.showPoints && (
              <button
                type="button"
                onClick={onAutoDistributePoints}
                className="text-xs text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
              >
                100点満点に自動配分
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
