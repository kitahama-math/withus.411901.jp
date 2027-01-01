import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { QuestionType, ScienceQuestion, TableData } from '../types';
import { DiagramEditorControl } from './DiagramEditorControl';

interface QuestionInlineEditorProps {
  question: ScienceQuestion;
  onSave: (updated: ScienceQuestion) => void;
  onCancel: () => void;
}

export function QuestionInlineEditor({
  question,
  onSave,
  onCancel,
}: QuestionInlineEditorProps) {
  const [draft, setDraft] = useState<ScienceQuestion>({
    ...question,
    diagram: question.diagram ? { ...question.diagram } : undefined,
    choices: question.choices ? [...question.choices] : undefined,
    tableData: question.tableData
      ? {
          caption: question.tableData.caption ?? '',
          headers: [...question.tableData.headers],
          rows: question.tableData.rows.map((r) => [...r]),
        }
      : undefined,
  });

  function handleTypeChange(nextType: QuestionType) {
    setDraft((prev) => ({
      ...prev,
      type: nextType,
      choices:
        nextType === 'multiple_choice'
          ? prev.choices && prev.choices.length === 4
            ? prev.choices
            : ['ア. ', 'イ. ', 'ウ. ', 'エ. ']
          : undefined,
    }));
  }

  function handleChoiceChange(idx: number, value: string) {
    setDraft((prev) => {
      const choices = prev.choices ? [...prev.choices] : ['ア. ', 'イ. ', 'ウ. ', 'エ. '];
      choices[idx] = value;
      return { ...prev, choices };
    });
  }

  function updateTable(updater: (table: TableData) => TableData) {
    setDraft((prev) => {
      if (!prev.tableData) return prev;
      return { ...prev, tableData: updater(prev.tableData) };
    });
  }

  function handleAddTable() {
    setDraft((prev) => ({
      ...prev,
      tableData: {
        caption: '実験結果',
        headers: ['条件', '結果1', '結果2'],
        rows: [
          ['', '', ''],
          ['', '', ''],
        ],
      },
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      ...draft,
      points:
        typeof draft.points === 'number' && !Number.isNaN(draft.points)
          ? Math.max(0, draft.points)
          : undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="no-print bg-[#F8FAFC] border border-[#0F766E]/40 rounded-lg p-4 space-y-4 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
        <span className="font-bold text-[#0F172A]">
          第{question.number}問の編集
        </span>
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-xs text-[#334155]">
            <span>形式</span>
            <select
              value={draft.type}
              onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
              className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs"
            >
              <option value="multiple_choice">4択</option>
              <option value="short_answer">一問一答</option>
              <option value="calculation">計算</option>
              <option value="descriptive">記述</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#334155]">
            <span>配点</span>
            <input
              type="number"
              min={0}
              max={100}
              value={draft.points ?? ''}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  points: e.target.value === '' ? undefined : Number(e.target.value),
                }))
              }
              className="w-16 rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs tabular-nums"
            />
            <span>点</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-xs font-bold text-[#475569] mb-1">単元名</span>
          <input
            type="text"
            value={draft.unit}
            onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
          />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#475569] mb-1">
            解答欄の単位（任意）
          </span>
          <input
            type="text"
            value={draft.unitLabel ?? ''}
            onChange={(e) => setDraft((prev) => ({ ...prev, unitLabel: e.target.value }))}
            placeholder="例：g / Ω / % / J"
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-xs font-bold text-[#475569] mb-1">問題文</span>
        <textarea
          rows={3}
          value={draft.question}
          onChange={(e) => setDraft((prev) => ({ ...prev, question: e.target.value }))}
          className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-sm leading-relaxed"
        />
      </label>

      {draft.type === 'multiple_choice' && draft.choices && (
        <div className="space-y-2">
          <span className="block text-xs font-bold text-[#475569]">選択肢（4択）</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {draft.choices.map((choice, idx) => (
              <input
                key={idx}
                type="text"
                value={choice}
                onChange={(e) => handleChoiceChange(idx, e.target.value)}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
              />
            ))}
          </div>
        </div>
      )}

      {/* Optional diagram editor */}
      <DiagramEditorControl
        value={draft.diagram}
        onChange={(nextDiagram) =>
          setDraft((prev) => ({ ...prev, diagram: nextDiagram }))
        }
      />

      {/* Optional data table editor */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-[#475569]">実験・観測データ表</span>
          {!draft.tableData ? (
            <button
              type="button"
              onClick={handleAddTable}
              className="inline-flex items-center gap-1 text-xs text-[#0F766E] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              表を追加
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDraft((prev) => ({ ...prev, tableData: undefined }))}
              className="inline-flex items-center gap-1 text-xs text-[#DC2626] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              表を削除
            </button>
          )}
        </div>
        {draft.tableData && (
          <div className="space-y-2 bg-white border border-[#CBD5E1] rounded p-3">
            <input
              type="text"
              value={draft.tableData.caption ?? ''}
              onChange={(e) =>
                updateTable((t) => ({ ...t, caption: e.target.value }))
              }
              placeholder="表タイトル（任意）"
              className="w-full rounded border border-[#E2E8F0] px-2 py-1 text-xs"
            />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    {draft.tableData.headers.map((h, ci) => (
                      <th key={ci} className="p-0.5">
                        <input
                          type="text"
                          value={h}
                          onChange={(e) =>
                            updateTable((t) => {
                              const headers = [...t.headers];
                              headers[ci] = e.target.value;
                              return { ...t, headers };
                            })
                          }
                          className="w-full rounded border border-[#CBD5E1] bg-[#F1F5F9] px-2 py-1 font-bold text-center"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {draft.tableData.rows.map((row, ri) => (
                    <tr key={ri}>
                      {draft.tableData!.headers.map((_, ci) => (
                        <td key={ci} className="p-0.5">
                          <input
                            type="text"
                            value={row[ci] ?? ''}
                            onChange={(e) =>
                              updateTable((t) => {
                                const rows = t.rows.map((r) => [...r]);
                                rows[ri][ci] = e.target.value;
                                return { ...t, rows };
                              })
                            }
                            className="w-full rounded border border-[#E2E8F0] px-2 py-1 text-center"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-3 text-xs pt-1">
              <button
                type="button"
                onClick={() =>
                  updateTable((t) => ({
                    ...t,
                    rows: [...t.rows, t.headers.map(() => '')],
                  }))
                }
                className="text-[#0F766E] hover:underline cursor-pointer"
              >
                + 行を追加
              </button>
              {draft.tableData.rows.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    updateTable((t) => ({
                      ...t,
                      rows: t.rows.slice(0, -1),
                    }))
                  }
                  className="text-[#64748B] hover:underline cursor-pointer"
                >
                  − 最終行を削除
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  updateTable((t) => ({
                    ...t,
                    headers: [...t.headers, '項目'],
                    rows: t.rows.map((r) => [...r, '']),
                  }))
                }
                className="text-[#0F766E] hover:underline cursor-pointer"
              >
                + 列を追加
              </button>
            </div>
          </div>
        )}
      </div>

      <label className="block">
        <span className="block text-xs font-bold text-[#475569] mb-1">模範解答</span>
        <input
          type="text"
          value={draft.answer}
          onChange={(e) => setDraft((prev) => ({ ...prev, answer: e.target.value }))}
          className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm font-bold"
        />
      </label>

      <label className="block">
        <span className="block text-xs font-bold text-[#475569] mb-1">解説</span>
        <textarea
          rows={3}
          value={draft.explanation}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, explanation: e.target.value }))
          }
          className="w-full rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs leading-relaxed"
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="block text-xs font-bold text-[#475569] mb-1">
            ヒント（任意・印刷設定で表示切替）
          </span>
          <input
            type="text"
            value={draft.hint}
            onChange={(e) => setDraft((prev) => ({ ...prev, hint: e.target.value }))}
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
          />
        </label>
        <label className="block">
          <span className="block text-xs font-bold text-[#475569] mb-1">
            重要ポイント
          </span>
          <input
            type="text"
            value={draft.keyPoint}
            onChange={(e) => setDraft((prev) => ({ ...prev, keyPoint: e.target.value }))}
            className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-xs font-bold text-[#475569] mb-1">
          よくある間違い（任意）
        </span>
        <input
          type="text"
          value={draft.commonMistake ?? ''}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, commonMistake: e.target.value }))
          }
          className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs"
        />
      </label>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
        <button
          type="button"
          onClick={onCancel}
          className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-4 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
        >
          変更を反映
        </button>
      </div>
    </form>
  );
}
