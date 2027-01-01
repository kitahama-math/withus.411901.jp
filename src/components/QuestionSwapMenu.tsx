import { Loader2, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { SWAP_ACTION_OPTIONS } from '../data/curriculum';
import type { SwapAction } from '../types';

interface QuestionSwapMenuProps {
  label: string;
  isBusy: boolean;
  onExecute: (action: SwapAction, customInstruction: string) => void;
  onClose: () => void;
}

export function QuestionSwapMenu({
  label,
  isBusy,
  onExecute,
  onClose,
}: QuestionSwapMenuProps) {
  const [selectedAction, setSelectedAction] = useState<SwapAction>('similar');
  const [customInstruction, setCustomInstruction] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onExecute(
      customInstruction.trim() ? 'custom' : selectedAction,
      customInstruction.trim()
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print mt-2 mb-3 bg-[#F0FDFA] border border-[#99F6E4] rounded-lg p-3.5 space-y-3 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-[#0F172A]">
          {label}だけを変更
        </span>
        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          aria-label="閉じる"
          className="text-[#64748B] hover:text-[#0F172A] cursor-pointer disabled:opacity-40"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.2fr] gap-2.5">
        <label className="block">
          <span className="block text-[11px] font-bold text-[#334155] mb-1">
            変更パターン
          </span>
          <select
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value as SwapAction)}
            disabled={isBusy}
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
          >
            {SWAP_ACTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-[11px] font-bold text-[#334155] mb-1">
            個別オーダー（任意・入力すると優先）
          </span>
          <input
            type="text"
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            disabled={isBusy}
            placeholder="例：グラフではなく表から計算する問題に"
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8]"
          />
        </label>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isBusy}
          className="px-3 py-1.5 rounded border border-[#CBD5E1] bg-white text-[#475569] hover:text-[#0F172A] cursor-pointer disabled:opacity-40"
        >
          キャンセル
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="px-3.5 py-1.5 rounded bg-[#0F766E] hover:bg-[#0D9488] disabled:bg-[#94A3B8] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
        >
          {isBusy ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>変更中…</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>この問題だけ変更</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
