import { Download, FileText, Printer, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  FIELD_OPTIONS,
  formatDifficultyLabel,
  formatFieldLabel,
  formatGradeLabel,
  formatPurposeLabel,
} from '../data/curriculum';
import type { ScienceField, SheetTab, Worksheet } from '../types';
import { getQuestionCount, isGroupedWorksheet } from '../utils/storage';

interface SavedLibraryViewProps {
  worksheets: Worksheet[];
  onOpenWorksheet: (worksheet: Worksheet, tab: SheetTab) => void;
  onDeleteWorksheet: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onGoCreate: () => void;
}

export function SavedLibraryView({
  worksheets,
  onOpenWorksheet,
  onDeleteWorksheet,
  onExportJson,
  onImportJson,
  onGoCreate,
}: SavedLibraryViewProps) {
  const [filterField, setFilterField] = useState<ScienceField>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = worksheets.filter(
    (ws) => filterField === 'all' || ws.field === filterField
  );

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] tracking-tight">
            保存したプリント
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            作成した問題用紙と解答・解説を再編集したり、必要なときにすぐ印刷できます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExportJson}
              disabled={worksheets.length === 0}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 text-xs font-medium text-[#334155] inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON書出</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#334155] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>JSON読込</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onImportJson(file);
                }
                e.target.value = '';
              }}
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg">
            {FIELD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilterField(opt.value)}
                className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterField === opt.value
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

      {filtered.length === 0 ? (
        <div className="mt-8 bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
          <p className="font-display text-base font-bold text-[#0F172A]">
            {worksheets.length === 0
              ? '保存されているプリントはまだありません'
              : '該当する分野のプリントがありません'}
          </p>
          <p className="mt-2 text-sm text-[#64748B]">
            問題用紙を作成して「保存」を押すと、ここに一覧表示されます。
          </p>
          <button
            type="button"
            onClick={onGoCreate}
            className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            プリントを作成する
          </button>
        </div>
      ) : (
        <div className="mt-6 bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {filtered.map((ws) => {
            const dateStr = new Date(ws.createdAt).toLocaleDateString('ja-JP', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
            const qCount = getQuestionCount(ws);
            const countText = isGroupedWorksheet(ws)
              ? `大問${ws.sections!.length}（計${qCount}問）`
              : `全${qCount}問`;
            return (
              <div
                key={ws.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#0F172A] truncate">
                    {ws.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                    {ws.purpose ? `${formatPurposeLabel(ws.purpose)} · ` : ''}
                    {formatGradeLabel(ws.grade)} · {formatFieldLabel(ws.field)} ·{' '}
                    {formatDifficultyLabel(ws.difficulty)} · {countText} ·{' '}
                    {dateStr}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenWorksheet(ws, 'worksheet')}
                    className="px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    問題用紙
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenWorksheet(ws, 'answer_sheet')}
                    className="px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    解答用紙
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenWorksheet(ws, 'explanations')}
                    className="px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#334155] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    解説
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWorksheet(ws.id)}
                    className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    aria-label={`${ws.title}を削除`}
                    title="削除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
