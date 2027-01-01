import { ArrowRight, FlaskConical, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { QUICK_PRESETS, type QuickPreset } from '../data/curriculum';

const HERO_IMAGE_PATH = '/src/assets/images/anime_science_room_banner_1798790433930.jpg';

interface EmptyStageProps {
  onOpenBuilder: () => void;
  onSelectPreset: (preset: QuickPreset) => void;
  isGenerating: boolean;
}

export function EmptyStage({
  onOpenBuilder,
  onSelectPreset,
  isGenerating,
}: EmptyStageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section className="max-w-4xl mx-auto bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
      <div className="relative w-full h-[190px] sm:h-[220px] bg-[#F7F9FB] border-b border-[#E2E8F0] overflow-hidden">
        {!imgFailed ? (
          <img
            src={HERO_IMAGE_PATH}
            alt="窓辺から光が差し込む中学校の理科室を描いたアニメ風背景イラスト"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-[center_68%]"
          />
        ) : (
          <div className="w-full h-full graph-paper-bg flex flex-col items-center justify-center text-[#475569]">
            <FlaskConical className="w-10 h-10 text-[#0F766E] mb-2" />
            <p className="font-display text-lg font-bold text-[#0F172A]">理科_問題作成ツール</p>
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1
              className="font-display text-2xl lg:text-[30px] font-bold text-[#0F172A] tracking-tight leading-snug"
              style={{ textWrap: 'balance' }}
            >
              印刷・PDF配布できる、中学生向け理科プリントを作成します
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#475569]">
              学年・分野・単元・出題形式を選ぶと、A4サイズの問題用紙と解答・解説を作成します。作成後は問題文や配点の直接編集、並べ替え、段組調整を行い、PDFデータとして保存またはそのまま印刷できます。
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenBuilder}
            className="px-5 py-3 rounded-lg bg-[#0F766E] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>学年・範囲を選んで作成</span>
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
          <h2 className="text-sm font-bold text-[#0F172A] mb-3">
            おすすめの作成テンプレート
          </h2>
          <div className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onSelectPreset(preset)}
                className="w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F172A] group-hover:text-[#0F766E] transition-colors truncate">
                    {preset.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B] truncate">
                    {preset.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] shrink-0 whitespace-nowrap">
                  作成する
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
