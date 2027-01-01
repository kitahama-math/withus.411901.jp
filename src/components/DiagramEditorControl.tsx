import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { DIAGRAM_PRESETS, getDiagramPreset } from '../data/diagrams';
import type { DiagramData } from '../types';
import { ScienceDiagram } from './ScienceDiagram';

interface DiagramEditorControlProps {
  value?: DiagramData;
  onChange: (next: DiagramData | undefined) => void;
  title?: string;
}

function readFileAsResizedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('SVGの読み込みに失敗しました。'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('画像の解析に失敗しました。'));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function DiagramEditorControl({
  value,
  onChange,
  title = '図（実験装置・グラフ・画像）',
}: DiagramEditorControlProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function handleSelectPreset(presetId: string) {
    setUploadError(null);
    if (!presetId) {
      onChange(undefined);
      return;
    }
    const preset = getDiagramPreset(presetId);
    if (!preset) return;
    onChange({
      kind: 'svg_preset',
      presetId: preset.id,
      caption: preset.defaultCaption,
      widthPercent: preset.defaultWidthPercent,
    });
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('画像サイズは 5MB 以下にしてください。');
      return;
    }
    try {
      setUploadError(null);
      const dataUrl = await readFileAsResizedDataUrl(file);
      onChange({
        kind: 'image',
        imageUrl: dataUrl,
        caption: value?.caption || '図',
        widthPercent: value?.widthPercent ?? 70,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : '画像の読み込みに失敗しました。');
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#475569]">{title}</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 text-xs text-[#0F766E] hover:underline cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>画像を挿入</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => void handleFileChange(e)}
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onChange(undefined);
              }}
              className="inline-flex items-center gap-1 text-xs text-[#DC2626] hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>図を削除</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#CBD5E1] rounded p-3 space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-[1.3fr_1fr] gap-2.5">
          <label className="block">
            <span className="block text-[11px] font-bold text-[#64748B] mb-1">
              内蔵の理科図から選択
            </span>
            <select
              value={value?.kind === 'svg_preset' ? value.presetId ?? '' : ''}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A]"
            >
              <option value="">（図なし）</option>
              <optgroup label="物理">
                {DIAGRAM_PRESETS.filter((p) => p.field === 'physics').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="化学">
                {DIAGRAM_PRESETS.filter((p) => p.field === 'chemistry').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="生物">
                {DIAGRAM_PRESETS.filter((p) => p.field === 'biology').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="地学">
                {DIAGRAM_PRESETS.filter((p) => p.field === 'earth').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] font-bold text-[#64748B] mb-1">
              表示幅：{value?.widthPercent ?? 76}%
            </span>
            <input
              type="range"
              min={40}
              max={100}
              step={2}
              disabled={!value}
              value={value?.widthPercent ?? 76}
              onChange={(e) =>
                value &&
                onChange({ ...value, widthPercent: Number(e.target.value) })
              }
              className="w-full accent-[#0F766E] mt-1.5 disabled:opacity-40"
            />
          </label>
        </div>

        {value && (
          <>
            <label className="block">
              <span className="block text-[11px] font-bold text-[#64748B] mb-1">
                図のタイトル・キャプション（任意）
              </span>
              <input
                type="text"
                value={value.caption ?? ''}
                onChange={(e) => onChange({ ...value, caption: e.target.value })}
                placeholder="例：図1 実験装置のようす"
                className="w-full rounded border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
              />
            </label>
            <div className="pt-1 border-t border-[#F1F5F9]">
              <ScienceDiagram diagram={value} compact />
            </div>
          </>
        )}

        {uploadError && (
          <p className="text-[11px] text-[#DC2626]">{uploadError}</p>
        )}
      </div>
    </div>
  );
}
