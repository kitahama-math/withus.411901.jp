import type { DiagramData } from '../types';

interface ScienceDiagramProps {
  diagram: DiagramData;
  compact?: boolean;
}

const STROKE = '#0F172A';
const MUTED = '#475569';
const GRID = '#CBD5E1';
const FILL_LIGHT = '#F1F5F9';

function renderPresetSvg(presetId: string) {
  switch (presetId) {
    case 'lens_experiment':
      return (
        <svg viewBox="0 0 460 150" className="w-full h-auto block" role="img" aria-label="凸レンズの実験装置">
          {/* Optical axis */}
          <line x1="20" y1="80" x2="440" y2="80" stroke={MUTED} strokeWidth="1" strokeDasharray="5 4" />
          {/* Optical bench */}
          <rect x="28" y="122" width="404" height="6" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.2" />
          {/* Ruler ticks */}
          {[40, 80, 120, 160, 200, 240, 280, 320, 360, 400].map((x) => (
            <line key={x} x1={x} y1="122" x2={x} y2="128" stroke={STROKE} strokeWidth="0.9" />
          ))}
          {/* Object (candle/arrow) */}
          <line x1="90" y1="80" x2="90" y2="42" stroke={STROKE} strokeWidth="2.4" />
          <polygon points="90,34 84,45 96,45" fill={STROKE} />
          <rect x="86" y="80" width="8" height="42" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.2" />
          <text x="90" y="25" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">物体</text>
          {/* Focus points */}
          <circle cx="160" cy="80" r="2.8" fill={STROKE} />
          <text x="160" y="96" textAnchor="middle" fontSize="11" fill={STROKE}>F</text>
          <text x="160" y="109" textAnchor="middle" fontSize="9" fill={MUTED}>(焦点)</text>
          <circle cx="300" cy="80" r="2.8" fill={STROKE} />
          <text x="300" y="96" textAnchor="middle" fontSize="11" fill={STROKE}>F</text>
          <text x="300" y="109" textAnchor="middle" fontSize="9" fill={MUTED}>(焦点)</text>
          {/* 2F marks */}
          <line x1="90" y1="76" x2="90" y2="84" stroke={STROKE} strokeWidth="1.2" />
          <line x1="370" y1="76" x2="370" y2="84" stroke={STROKE} strokeWidth="1.2" />
          <text x="370" y="70" textAnchor="middle" fontSize="10" fill={MUTED}>2F</text>
          {/* Convex Lens */}
          <path d="M 230 28 Q 248 80 230 122 Q 212 80 230 28 Z" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.8" />
          <text x="230" y="20" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">凸レンズ</text>
          {/* Rays */}
          <line x1="90" y1="40" x2="230" y2="40" stroke={STROKE} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="230" y1="40" x2="370" y2="120" stroke={STROKE} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="90" y1="40" x2="370" y2="120" stroke={STROKE} strokeWidth="1" strokeDasharray="3 3" />
          {/* Screen */}
          <rect x="370" y="34" width="6" height="88" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.5" />
          <text x="394" y="54" textAnchor="start" fontSize="11" fill={STROKE} fontWeight="bold">スクリーン</text>
          {/* Dimension arrow */}
          <line x1="90" y1="138" x2="230" y2="138" stroke={MUTED} strokeWidth="1" />
          <line x1="90" y1="134" x2="90" y2="142" stroke={MUTED} strokeWidth="1" />
          <line x1="230" y1="134" x2="230" y2="142" stroke={MUTED} strokeWidth="1" />
          <text x="160" y="148" textAnchor="middle" fontSize="9.5" fill={STROKE}>物体〜レンズの距離</text>
          <line x1="230" y1="138" x2="370" y2="138" stroke={MUTED} strokeWidth="1" />
          <line x1="370" y1="134" x2="370" y2="142" stroke={MUTED} strokeWidth="1" />
          <text x="300" y="148" textAnchor="middle" fontSize="9.5" fill={STROKE}>レンズ〜像の距離</text>
        </svg>
      );

    case 'spring_hooke':
      return (
        <svg viewBox="0 0 300 185" className="w-full h-auto block" role="img" aria-label="ばねとおもりの実験">
          {/* Ceiling bar */}
          <rect x="30" y="14" width="240" height="8" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.2" />
          {/* Left: natural length */}
          <line x1="95" y1="22" x2="95" y2="34" stroke={STROKE} strokeWidth="1.5" />
          <polyline
            points="95,34 86,40 104,47 86,54 104,61 86,68 104,75 95,81"
            fill="none"
            stroke={STROKE}
            strokeWidth="1.6"
          />
          <line x1="95" y1="81" x2="95" y2="92" stroke={STROKE} strokeWidth="1.5" />
          <text x="95" y="110" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">自然の長さ</text>
          <line x1="65" y1="22" x2="65" y2="92" stroke={MUTED} strokeWidth="1" />
          <line x1="61" y1="22" x2="69" y2="22" stroke={MUTED} strokeWidth="1" />
          <line x1="61" y1="92" x2="69" y2="92" stroke={MUTED} strokeWidth="1" />
          <text x="58" y="61" textAnchor="end" fontSize="10" fill={STROKE}>10.0 cm</text>
          {/* Dashed reference line */}
          <line x1="95" y1="92" x2="215" y2="92" stroke={GRID} strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Right: stretched with weight */}
          <line x1="205" y1="22" x2="205" y2="34" stroke={STROKE} strokeWidth="1.5" />
          <polyline
            points="205,34 195,43 215,55 195,67 215,79 195,91 215,103 195,115 205,123"
            fill="none"
            stroke={STROKE}
            strokeWidth="1.6"
          />
          <line x1="205" y1="123" x2="205" y2="136" stroke={STROKE} strokeWidth="1.5" />
          <rect x="187" y="136" width="36" height="30" rx="3" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.6" />
          <text x="205" y="155" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">おもり</text>
          {/* Extension bracket */}
          <line x1="234" y1="92" x2="234" y2="123" stroke={STROKE} strokeWidth="1.2" />
          <line x1="230" y1="92" x2="238" y2="92" stroke={STROKE} strokeWidth="1.2" />
          <line x1="230" y1="123" x2="238" y2="123" stroke={STROKE} strokeWidth="1.2" />
          <text x="242" y="111" textAnchor="start" fontSize="10" fill={STROKE}>ばねののび</text>
        </svg>
      );

    case 'density_measure':
      return (
        <svg viewBox="0 0 380 155" className="w-full h-auto block" role="img" aria-label="電子てんびんとメスシリンダー">
          {/* Electronic balance */}
          <g transform="translate(22, 18)">
            <rect x="28" y="34" width="32" height="22" rx="2" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.5" />
            <text x="44" y="49" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">金属</text>
            <line x1="16" y1="56" x2="72" y2="56" stroke={STROKE} strokeWidth="2" />
            <line x1="44" y1="56" x2="44" y2="66" stroke={STROKE} strokeWidth="2" />
            <polygon points="8,66 80,66 88,108 0,108" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
            <rect x="22" y="76" width="44" height="16" rx="2" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.1" />
            <text x="44" y="88" textAnchor="middle" fontSize="9" fill={STROKE} fontFamily="monospace">27.0 g</text>
            <text x="44" y="128" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">電子てんびん</text>
          </g>
          {/* Graduated cylinder BEFORE */}
          <g transform="translate(158, 12)">
            <rect x="20" y="18" width="44" height="96" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.5" />
            <rect x="21" y="64" width="42" height="49" fill={FILL_LIGHT} />
            <line x1="20" y1="64" x2="64" y2="64" stroke={STROKE} strokeWidth="1.4" />
            {[30, 42, 54, 66, 78, 90, 102].map((y) => (
              <line key={y} x1="20" y1={y} x2="31" y2={y} stroke={STROKE} strokeWidth="1" />
            ))}
            <line x1="12" y1="114" x2="72" y2="114" stroke={STROKE} strokeWidth="2" />
            <text x="42" y="10" textAnchor="middle" fontSize="10" fill={MUTED}>水のみ (V₁)</text>
            <text x="72" y="67" textAnchor="start" fontSize="9.5" fill={STROKE}>水面</text>
          </g>
          {/* Arrow */}
          <line x1="242" y1="74" x2="266" y2="74" stroke={STROKE} strokeWidth="1.6" />
          <polygon points="272,74 263,69 263,79" fill={STROKE} />
          {/* Graduated cylinder AFTER */}
          <g transform="translate(278, 12)">
            <rect x="20" y="18" width="44" height="96" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.5" />
            <rect x="21" y="46" width="42" height="67" fill={FILL_LIGHT} />
            <line x1="20" y1="46" x2="64" y2="46" stroke={STROKE} strokeWidth="1.4" />
            <rect x="30" y="92" width="24" height="19" rx="2" fill="#94A3B8" stroke={STROKE} strokeWidth="1.3" />
            {[30, 42, 54, 66, 78, 90, 102].map((y) => (
              <line key={y} x1="20" y1={y} x2="31" y2={y} stroke={STROKE} strokeWidth="1" />
            ))}
            <line x1="12" y1="114" x2="72" y2="114" stroke={STROKE} strokeWidth="2" />
            <text x="42" y="10" textAnchor="middle" fontSize="10" fill={MUTED}>金属を入れた後 (V₂)</text>
            <text x="42" y="134" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">体積 = V₂ − V₁</text>
          </g>
        </svg>
      );

    case 'solubility_curve':
      return (
        <svg viewBox="0 0 360 190" className="w-full h-auto block" role="img" aria-label="硝酸カリウムの溶解度曲線">
          {/* Grid */}
          {[0, 20, 40, 60, 80, 100, 120].map((v) => {
            const y = 152 - (v / 120) * 124;
            return (
              <g key={v}>
                <line x1="56" y1={y} x2="316" y2={y} stroke={GRID} strokeWidth="0.8" />
                <text x="49" y={y + 3.5} textAnchor="end" fontSize="9.5" fill={MUTED}>{v}</text>
              </g>
            );
          })}
          {[0, 10, 20, 30, 40, 50, 60].map((t) => {
            const x = 56 + (t / 60) * 260;
            return (
              <g key={t}>
                <line x1={x} y1="28" x2={x} y2="152" stroke={GRID} strokeWidth="0.8" />
                {t % 20 === 0 && (
                  <text x={x} y="166" textAnchor="middle" fontSize="9.5" fill={MUTED}>{t}</text>
                )}
              </g>
            );
          })}
          {/* Axes */}
          <line x1="56" y1="28" x2="56" y2="152" stroke={STROKE} strokeWidth="1.6" />
          <line x1="56" y1="152" x2="316" y2="152" stroke={STROKE} strokeWidth="1.6" />
          {/* Labels */}
          <text x="186" y="183" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">温度 〔℃〕</text>
          <text x="18" y="90" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold" transform="rotate(-90 18 90)">水100gに溶ける量 〔g〕</text>
          {/* KNO3 curve: (0,13), (20,32), (40,64), (60,110) */}
          <path
            d="M 56 138.6 Q 108 130 142.7 118.9 Q 186 105 229.3 85.9 Q 272 64 316 38.3"
            fill="none"
            stroke={STROKE}
            strokeWidth="2.2"
          />
          {[
            [0, 13],
            [20, 32],
            [40, 64],
            [60, 110],
          ].map(([t, g]) => {
            const cx = 56 + (t / 60) * 260;
            const cy = 152 - (g / 120) * 124;
            return <circle key={t} cx={cx} cy={cy} r="3.2" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />;
          })}
          <text x="275" y="42" textAnchor="end" fontSize="10.5" fill={STROKE} fontWeight="bold">硝酸カリウム</text>
        </svg>
      );

    case 'btb_test_tubes':
      return (
        <svg viewBox="0 0 380 145" className="w-full h-auto block" role="img" aria-label="BTB溶液とオオカナダモの試験管AからD">
          {/* Rack bar */}
          <rect x="24" y="102" width="332" height="8" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.3" />
          {[
            { label: 'A', plant: true, foil: false, light: true },
            { label: 'B', plant: true, foil: true, light: false },
            { label: 'C', plant: false, foil: false, light: true },
            { label: 'D', plant: false, foil: true, light: false },
          ].map((item, idx) => {
            const x = 60 + idx * 80;
            return (
              <g key={item.label} transform={`translate(${x}, 20)`}>
                {/* Sun rays for light */}
                {item.light && (
                  <g stroke={MUTED} strokeWidth="1.1">
                    <line x1="-10" y1="6" x2="2" y2="14" />
                    <line x1="12" y1="2" x2="12" y2="12" />
                    <line x1="34" y1="6" x2="22" y2="14" />
                  </g>
                )}
                {/* Tube body */}
                <path
                  d="M 2 22 L 2 84 Q 2 96 12 96 Q 22 96 22 84 L 22 22 Z"
                  fill={item.foil ? '#CBD5E1' : FILL_LIGHT}
                  stroke={STROKE}
                  strokeWidth="1.6"
                />
                {/* Rubber stopper */}
                <rect x="1" y="16" width="22" height="6" rx="1" fill="#475569" />
                {/* Plant silhouette */}
                {item.plant && !item.foil && (
                  <g stroke={STROKE} strokeWidth="1.2" fill="none">
                    <path d="M 12 88 Q 10 66 13 42" />
                    <line x1="12" y1="74" x2="6" y2="68" />
                    <line x1="12" y1="64" x2="18" y2="58" />
                    <line x1="12" y1="54" x2="7" y2="48" />
                  </g>
                )}
                {item.foil && (
                  <text x="12" y="61" textAnchor="middle" fontSize="8.5" fill={STROKE} fontWeight="bold">アルミ</text>
                )}
                <text x="12" y="114" textAnchor="middle" fontSize="11.5" fill={STROKE} fontWeight="bold">{item.label}</text>
              </g>
            );
          })}
          <text x="190" y="14" textAnchor="middle" fontSize="9.5" fill={MUTED}>※ A・Cは光を当て、B・Dはアルミはくでおおって暗所に置いた</text>
        </svg>
      );

    case 'seismic_waves':
      return (
        <svg viewBox="0 0 420 140" className="w-full h-auto block" role="img" aria-label="地震計の記録">
          {/* Baseline */}
          <line x1="20" y1="72" x2="400" y2="72" stroke={GRID} strokeWidth="1" />
          {/* Seismogram waveform */}
          <path
            d="M 20 72 L 90 72 L 96 63 L 102 81 L 108 64 L 114 80 L 120 65 L 126 79 L 132 63 L 138 80 L 144 66 L 150 78 L 156 64 L 162 79 L 168 65 L 174 79 L 180 42 L 188 104 L 196 28 L 204 114 L 212 34 L 220 108 L 228 40 L 236 102 L 244 46 L 252 96 L 260 52 L 268 90 L 276 58 L 284 86 L 292 62 L 300 82 L 308 65 L 316 79 L 324 68 L 332 76 L 340 70 L 355 72 L 400 72"
            fill="none"
            stroke={STROKE}
            strokeWidth="1.6"
          />
          {/* Vertical markers */}
          <line x1="90" y1="22" x2="90" y2="122" stroke={STROKE} strokeWidth="1" strokeDasharray="3 3" />
          <line x1="180" y1="22" x2="180" y2="122" stroke={STROKE} strokeWidth="1" strokeDasharray="3 3" />
          <text x="90" y="16" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">P波到着</text>
          <text x="180" y="16" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">S波到着</text>
          <text x="135" y="45" textAnchor="middle" fontSize="10" fill={MUTED}>初期微動</text>
          <text x="242" y="24" textAnchor="middle" fontSize="10" fill={MUTED}>主要動</text>
          {/* Bracket for PS time */}
          <line x1="90" y1="120" x2="180" y2="120" stroke={STROKE} strokeWidth="1.3" />
          <line x1="90" y1="115" x2="90" y2="124" stroke={STROKE} strokeWidth="1.3" />
          <line x1="180" y1="115" x2="180" y2="124" stroke={STROKE} strokeWidth="1.3" />
          <text x="135" y="135" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">初期微動継続時間</text>
          <text x="380" y="92" textAnchor="end" fontSize="10" fill={MUTED}>時間 →</text>
        </svg>
      );

    case 'ohms_circuit':
      return (
        <svg viewBox="0 0 360 165" className="w-full h-auto block" role="img" aria-label="オームの法則の回路図">
          {/* Main loop */}
          <polyline points="60,126 60,52 140,52" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <polyline points="220,52 300,52 300,126 196,126" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <polyline points="172,126 60,126" fill="none" stroke={STROKE} strokeWidth="1.8" />
          {/* Resistor */}
          <rect x="140" y="38" width="80" height="28" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <text x="180" y="56" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">抵抗器</text>
          {/* Voltmeter in parallel */}
          <polyline points="116,52 116,18 164,18" fill="none" stroke={STROKE} strokeWidth="1.4" />
          <polyline points="196,18 244,18 244,52" fill="none" stroke={STROKE} strokeWidth="1.4" />
          <circle cx="180" cy="18" r="14" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <text x="180" y="22.5" textAnchor="middle" fontSize="12" fill={STROKE} fontWeight="bold">V</text>
          {/* Ammeter in series */}
          <circle cx="300" cy="89" r="14" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <text x="300" y="93.5" textAnchor="middle" fontSize="12" fill={STROKE} fontWeight="bold">A</text>
          {/* Battery */}
          <line x1="172" y1="110" x2="172" y2="142" stroke={STROKE} strokeWidth="2.4" />
          <line x1="184" y1="118" x2="184" y2="134" stroke={STROKE} strokeWidth="2.4" />
          <line x1="196" y1="110" x2="196" y2="142" stroke={STROKE} strokeWidth="2.4" />
          <text x="165" y="106" textAnchor="end" fontSize="10" fill={STROKE}>＋</text>
          <text x="204" y="106" textAnchor="start" fontSize="10" fill={STROKE}>−</text>
          <text x="184" y="156" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">電源装置</text>
          {/* Switch */}
          <circle cx="60" cy="96" r="2.8" fill={STROKE} />
          <circle cx="60" cy="74" r="2.8" fill={STROKE} />
          <line x1="60" y1="96" x2="71" y2="75" stroke={STROKE} strokeWidth="1.8" />
          <text x="48" y="88" textAnchor="end" fontSize="9.5" fill={MUTED}>スイッチ</text>
        </svg>
      );

    case 'oxidation_heating':
      return (
        <svg viewBox="0 0 280 165" className="w-full h-auto block" role="img" aria-label="金属粉末の加熱実験装置">
          {/* Stainless dish */}
          <path d="M 94 54 L 106 70 L 174 70 L 186 54" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <path d="M 106 66 Q 140 50 174 66 Z" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.1" />
          <text x="140" y="34" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">ステンレス皿＋金属粉</text>
          <line x1="140" y1="38" x2="140" y2="54" stroke={MUTED} strokeWidth="1" />
          {/* Wire gauze */}
          <line x1="78" y1="74" x2="202" y2="74" stroke={STROKE} strokeWidth="2.4" strokeDasharray="4 2" />
          {/* Tripod */}
          <line x1="88" y1="75" x2="70" y2="146" stroke={STROKE} strokeWidth="2.2" />
          <line x1="192" y1="75" x2="210" y2="146" stroke={STROKE} strokeWidth="2.2" />
          {/* Gas burner */}
          <rect x="132" y="102" width="16" height="32" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          <polygon points="116,146 164,146 154,134 126,134" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.5" />
          {/* Flame */}
          <path d="M 140 76 Q 150 92 140 102 Q 130 92 140 76 Z" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.4" />
          {/* Desk line */}
          <line x1="36" y1="146" x2="244" y2="146" stroke={STROKE} strokeWidth="1.6" />
          <text x="200" y="124" textAnchor="start" fontSize="9.5" fill={MUTED}>ガスバーナー</text>
          <text x="206" y="76" textAnchor="start" fontSize="9.5" fill={MUTED}>金網</text>
        </svg>
      );

    case 'digestive_tubes':
      return (
        <svg viewBox="0 0 360 150" className="w-full h-auto block" role="img" aria-label="だ液の対照実験">
          {/* Water bath beaker */}
          <rect x="52" y="54" width="256" height="72" rx="4" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          <line x1="52" y1="70" x2="308" y2="70" stroke={STROKE} strokeWidth="1" strokeDasharray="4 3" />
          <text x="314" y="96" textAnchor="start" fontSize="9.5" fill={MUTED}>湯・水</text>
          {[
            { label: 'A', sub: 'だ液・40℃' },
            { label: 'B', sub: '水・40℃' },
            { label: 'C', sub: 'だ液・0℃' },
          ].map((item, idx) => {
            const x = 94 + idx * 80;
            return (
              <g key={item.label} transform={`translate(${x}, 24)`}>
                <path
                  d="M 0 0 L 0 74 Q 0 88 12 88 Q 24 88 24 74 L 24 0"
                  fill="#FFFFFF"
                  stroke={STROKE}
                  strokeWidth="1.6"
                />
                <rect x="1" y="42" width="22" height="32" fill="#E2E8F0" />
                <text x="12" y="18" textAnchor="middle" fontSize="11.5" fill={STROKE} fontWeight="bold">{item.label}</text>
                <text x="12" y="118" textAnchor="middle" fontSize="9.5" fill={STROKE}>{item.sub}</text>
              </g>
            );
          })}
          <text x="180" y="14" textAnchor="middle" fontSize="10" fill={MUTED}>各試験管にデンプン溶液を入れて10分間保温</text>
        </svg>
      );

    case 'humidity_curve':
      return (
        <svg viewBox="0 0 360 190" className="w-full h-auto block" role="img" aria-label="飽和水蒸気量の曲線グラフ">
          {[0, 5, 10, 15, 20, 25].map((v) => {
            const y = 152 - (v / 25) * 124;
            return (
              <g key={v}>
                <line x1="56" y1={y} x2="316" y2={y} stroke={GRID} strokeWidth="0.8" />
                <text x="49" y={y + 3.5} textAnchor="end" fontSize="9.5" fill={MUTED}>{v}</text>
              </g>
            );
          })}
          {[0, 5, 10, 15, 20, 25].map((t) => {
            const x = 56 + (t / 25) * 260;
            return (
              <g key={t}>
                <line x1={x} y1="28" x2={x} y2="152" stroke={GRID} strokeWidth="0.8" />
                <text x={x} y="166" textAnchor="middle" fontSize="9.5" fill={MUTED}>{t}</text>
              </g>
            );
          })}
          <line x1="56" y1="28" x2="56" y2="152" stroke={STROKE} strokeWidth="1.6" />
          <line x1="56" y1="152" x2="316" y2="152" stroke={STROKE} strokeWidth="1.6" />
          {/* Exact table points: (5,6.8), (10,9.4), (15,12.8), (20,17.3), (25,23.1) */}
          <path
            d="M 108 118.3 Q 134 112 160 105.4 Q 186 98 212 88.5 Q 238 78 264 66.2 Q 290 53 316 37.4"
            fill="none"
            stroke={STROKE}
            strokeWidth="2.2"
          />
          {[
            [5, 6.8],
            [10, 9.4],
            [15, 12.8],
            [20, 17.3],
            [25, 23.1],
          ].map(([t, g]) => (
            <circle
              key={t}
              cx={56 + (t / 25) * 260}
              cy={152 - (g / 25) * 124}
              r="3"
              fill="#FFFFFF"
              stroke={STROKE}
              strokeWidth="1.7"
            />
          ))}
          <text x="186" y="183" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">気温 〔℃〕</text>
          <text x="18" y="90" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold" transform="rotate(-90 18 90)">飽和水蒸気量 〔g/m³〕</text>
        </svg>
      );

    case 'movable_pulley':
      return (
        <svg viewBox="0 0 260 175" className="w-full h-auto block" role="img" aria-label="動滑車の模式図">
          {/* Ceiling */}
          <rect x="30" y="12" width="200" height="8" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.2" />
          {/* Left fixed string */}
          <line x1="86" y1="20" x2="86" y2="96" stroke={STROKE} strokeWidth="1.8" />
          {/* Right pulled string */}
          <line x1="138" y1="96" x2="138" y2="38" stroke={STROKE} strokeWidth="1.8" />
          <polygon points="138,28 132,40 144,40" fill={STROKE} />
          <text x="148" y="42" textAnchor="start" fontSize="11" fill={STROKE} fontWeight="bold">引く力 F</text>
          {/* Pulley wheel */}
          <circle cx="112" cy="96" r="26" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.8" />
          <circle cx="112" cy="96" r="4" fill={STROKE} />
          {/* Hanging rod & load */}
          <line x1="112" y1="100" x2="112" y2="128" stroke={STROKE} strokeWidth="2" />
          <rect x="86" y="128" width="52" height="32" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <text x="112" y="148" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">4 kg</text>
          {/* Height arrow */}
          <line x1="192" y1="96" x2="192" y2="160" stroke={MUTED} strokeWidth="1.1" strokeDasharray="3 2" />
          <line x1="186" y1="160" x2="202" y2="160" stroke={STROKE} strokeWidth="1.5" />
          <text x="200" y="132" textAnchor="start" fontSize="9.5" fill={MUTED}>高さ 3 m</text>
        </svg>
      );

    case 'neutralization_beaker':
      return (
        <svg viewBox="0 0 260 165" className="w-full h-auto block" role="img" aria-label="中和反応の実験">
          {/* Pipette / dropper */}
          <rect x="122" y="14" width="16" height="16" rx="6" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.4" />
          <polygon points="124,30 136,30 132,62 128,62" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.4" />
          <circle cx="130" cy="70" r="2.6" fill={STROKE} />
          <text x="148" y="34" textAnchor="start" fontSize="9.5" fill={STROKE}>水酸化ナトリウム水溶液</text>
          {/* Beaker */}
          <path d="M 84 82 L 84 146 L 176 146 L 176 82" fill="none" stroke={STROKE} strokeWidth="2" />
          <rect x="86" y="106" width="88" height="38" fill={FILL_LIGHT} />
          <line x1="84" y1="106" x2="176" y2="106" stroke={STROKE} strokeWidth="1.2" />
          <text x="130" y="130" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">うすい塩酸 10 cm³</text>
          <text x="130" y="160" textAnchor="middle" fontSize="9.5" fill={MUTED}>（BTB溶液を数滴加えた）</text>
        </svg>
      );

    case 'mendel_cross':
      return (
        <svg viewBox="0 0 400 135" className="w-full h-auto block" role="img" aria-label="エンドウの種子の形の遺伝">
          {/* Parent */}
          <circle cx="80" cy="36" r="16" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <text x="80" y="40" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">AA</text>
          <text x="80" y="65" textAnchor="middle" fontSize="9.5" fill={MUTED}>丸（純系）</text>
          <text x="130" y="41" textAnchor="middle" fontSize="14" fill={STROKE} fontWeight="bold">×</text>
          <circle cx="180" cy="36" r="16" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.8" strokeDasharray="3 2" />
          <text x="180" y="40" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">aa</text>
          <text x="180" y="65" textAnchor="middle" fontSize="9.5" fill={MUTED}>しわ（純系）</text>
          <text x="30" y="40" textAnchor="end" fontSize="10.5" fill={STROKE} fontWeight="bold">親</text>
          {/* Arrow to F1 */}
          <line x1="212" y1="36" x2="246" y2="36" stroke={STROKE} strokeWidth="1.5" />
          <polygon points="252,36 243,31 243,41" fill={STROKE} />
          <circle cx="290" cy="36" r="16" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <text x="290" y="40" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">子</text>
          <text x="290" y="65" textAnchor="middle" fontSize="9.5" fill={MUTED}>すべて丸</text>
          {/* Self-pollination arrow */}
          <path d="M 290 73 L 290 96 L 210 96" fill="none" stroke={STROKE} strokeWidth="1.4" />
          <polygon points="204,96 213,91 213,101" fill={STROKE} />
          <text x="262" y="89" textAnchor="middle" fontSize="9.5" fill={MUTED}>自家受粉</text>
          {/* Grandchild box */}
          <rect x="74" y="80" width="124" height="34" rx="4" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.4" />
          <text x="136" y="101" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">孫：丸 と しわ</text>
        </svg>
      );

    case 'celestial_sphere':
      return (
        <svg viewBox="0 0 320 165" className="w-full h-auto block" role="img" aria-label="透明半球と太陽の通り道">
          {/* Horizon ellipse */}
          <ellipse cx="160" cy="120" rx="110" ry="26" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          {/* Dome arc */}
          <path d="M 50 120 A 110 102 0 0 1 270 120" fill="none" stroke={STROKE} strokeWidth="1.6" />
          {/* Sun paths */}
          <path d="M 74 106 Q 160 12 246 134" fill="none" stroke={STROKE} strokeWidth="1.6" />
          <path d="M 96 100 Q 160 38 224 140" fill="none" stroke={STROKE} strokeWidth="1.3" strokeDasharray="5 3" />
          <path d="M 122 96 Q 160 68 198 143" fill="none" stroke={MUTED} strokeWidth="1.3" strokeDasharray="2 3" />
          {/* Observer O */}
          <circle cx="160" cy="120" r="3" fill={STROKE} />
          <text x="160" y="135" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">O</text>
          {/* Compass labels */}
          <text x="40" y="124" textAnchor="end" fontSize="10.5" fill={STROKE} fontWeight="bold">北</text>
          <text x="280" y="124" textAnchor="start" fontSize="10.5" fill={STROKE} fontWeight="bold">南</text>
          <text x="160" y="159" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">西（手前）</text>
          <text x="160" y="15" textAnchor="middle" fontSize="10" fill={MUTED}>天頂</text>
          {/* Path labels */}
          <text x="218" y="42" textAnchor="start" fontSize="9.5" fill={STROKE} fontWeight="bold">夏至</text>
          <text x="230" y="64" textAnchor="start" fontSize="9.5" fill={STROKE}>春分・秋分</text>
          <text x="210" y="88" textAnchor="start" fontSize="9.5" fill={MUTED}>冬至</text>
        </svg>
      );

    case 'magnetic_field':
      return (
        <svg viewBox="0 0 360 130" className="w-full h-auto block" role="img" aria-label="棒磁石の磁界">
          {/* Field lines */}
          <ellipse cx="180" cy="65" rx="135" ry="50" fill="none" stroke={MUTED} strokeWidth="1.1" />
          <ellipse cx="180" cy="65" rx="102" ry="34" fill="none" stroke={MUTED} strokeWidth="1.1" />
          <line x1="25" y1="65" x2="105" y2="65" stroke={MUTED} strokeWidth="1.1" />
          <line x1="255" y1="65" x2="335" y2="65" stroke={MUTED} strokeWidth="1.1" />
          {/* Bar magnet */}
          <rect x="108" y="49" width="72" height="32" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.8" />
          <rect x="180" y="49" width="72" height="32" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <text x="144" y="70" textAnchor="middle" fontSize="14" fill={STROKE} fontWeight="bold">N</text>
          <text x="216" y="70" textAnchor="middle" fontSize="14" fill={STROKE} fontWeight="bold">S</text>
          {/* Direction arrows on lines */}
          <polygon points="184,15 174,11 174,19" fill={STROKE} />
          <polygon points="184,115 174,111 174,119" fill={STROKE} />
        </svg>
      );

    case 'weather_front':
      return (
        <svg viewBox="0 0 420 130" className="w-full h-auto block" role="img" aria-label="前線の断面模式図">
          <line x1="20" y1="112" x2="400" y2="112" stroke={STROKE} strokeWidth="1.8" />
          {/* Cold air wedge (cold front) */}
          <path d="M 20 112 L 20 62 Q 95 66 136 112 Z" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          <text x="66" y="96" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">寒気</text>
          <text x="136" y="126" textAnchor="middle" fontSize="9.5" fill={STROKE}>寒冷前線</text>
          {/* Warm air center */}
          <text x="200" y="76" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">暖気</text>
          {/* Warm front gentle slope */}
          <path d="M 264 112 L 400 58 L 400 112 Z" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          <text x="352" y="98" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">寒気</text>
          <text x="264" y="126" textAnchor="middle" fontSize="9.5" fill={STROKE}>温暖前線</text>
          {/* Cloud silhouettes */}
          <ellipse cx="118" cy="40" rx="22" ry="20" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.2" />
          <ellipse cx="298" cy="44" rx="44" ry="12" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.2" />
        </svg>
      );

    case 'moon_phases':
      return (
        <svg viewBox="0 0 340 165" className="w-full h-auto block" role="img" aria-label="太陽と地球と月の位置関係">
          {/* Sunlight arrows */}
          {[35, 65, 95, 125].map((y) => (
            <g key={y}>
              <line x1="20" y1={y} x2="62" y2={y} stroke={STROKE} strokeWidth="1.2" />
              <polygon points={`${68},${y} 59,${y - 3.5} 59,${y + 3.5}`} fill={STROKE} />
            </g>
          ))}
          <text x="42" y="20" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">太陽光</text>
          {/* Orbit */}
          <circle cx="195" cy="82" r="56" fill="none" stroke={MUTED} strokeWidth="1.1" strokeDasharray="4 3" />
          {/* Earth */}
          <circle cx="195" cy="82" r="16" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.8" />
          <path d="M 195 66 A 16 16 0 0 1 195 98 Z" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.2" />
          <text x="195" y="110" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">地球</text>
          {/* 4 Moon positions */}
          {[
            { cx: 139, cy: 82, label: 'A', pos: 'end', dx: -12, dy: 4 },
            { cx: 195, cy: 26, label: 'B', pos: 'middle', dx: 0, dy: -12 },
            { cx: 251, cy: 82, label: 'C', pos: 'start', dx: 12, dy: 4 },
            { cx: 195, cy: 138, label: 'D', pos: 'middle', dx: 0, dy: 20 },
          ].map((m) => (
            <g key={m.label}>
              <circle cx={m.cx} cy={m.cy} r="9" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.4" />
              <path d={`M ${m.cx} ${m.cy - 9} A 9 9 0 0 1 ${m.cx} ${m.cy + 9} Z`} fill="#475569" />
              <text x={m.cx + m.dx} y={m.cy + m.dy} textAnchor={m.pos as 'start' | 'middle' | 'end'} fontSize="10.5" fill={STROKE} fontWeight="bold">
                {m.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'gas_collection':
      return (
        <svg viewBox="0 0 380 145" className="w-full h-auto block" role="img" aria-label="水上置換法の装置">
          {/* Flask */}
          <polygon points="62,48 76,48 102,118 36,118" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <rect x="42" y="96" width="54" height="21" fill={FILL_LIGHT} />
          <rect x="61" y="38" width="16" height="10" fill="#475569" />
          {/* Delivery tube */}
          <polyline points="69,38 69,24 148,24 148,108 242,108 242,88" fill="none" stroke={STROKE} strokeWidth="2" />
          {/* Water trough */}
          <rect x="196" y="74" width="142" height="46" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.6" />
          {/* Inverted gas jar */}
          <rect x="232" y="28" width="52" height="72" rx="3" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <rect x="233" y="64" width="50" height="35" fill={FILL_LIGHT} />
          <circle cx="250" cy="82" r="2.2" fill="#FFFFFF" stroke={STROKE} strokeWidth="1" />
          <circle cx="258" cy="72" r="2.6" fill="#FFFFFF" stroke={STROKE} strokeWidth="1" />
          <text x="69" y="135" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">反応容器</text>
          <text x="258" y="20" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">集気びん（気体）</text>
          <text x="267" y="135" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">水そう</text>
        </svg>
      );

    case 'carbon_cycle':
      return (
        <svg viewBox="0 0 420 165" className="w-full h-auto block" role="img" aria-label="自然界の炭素の循環">
          {/* Atmosphere cloud box */}
          <rect x="135" y="14" width="150" height="36" rx="18" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.6" />
          <text x="210" y="36" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">大気中の CO₂</text>
          {/* Plants */}
          <rect x="34" y="102" width="106" height="44" rx="4" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <text x="87" y="122" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">植物</text>
          <text x="87" y="137" textAnchor="middle" fontSize="9.5" fill={MUTED}>（生産者）</text>
          {/* Animals */}
          <rect x="166" y="102" width="90" height="44" rx="4" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.6" />
          <text x="211" y="122" textAnchor="middle" fontSize="11" fill={STROKE} fontWeight="bold">動物</text>
          <text x="211" y="137" textAnchor="middle" fontSize="9.5" fill={MUTED}>（消費者）</text>
          {/* Fossil fuels / factory */}
          <rect x="282" y="102" width="110" height="44" rx="4" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.6" />
          <text x="337" y="122" textAnchor="middle" fontSize="10.5" fill={STROKE} fontWeight="bold">化石燃料の燃焼</text>
          <text x="337" y="137" textAnchor="middle" fontSize="9" fill={MUTED}>（火力発電・車）</text>
          {/* Arrow: Atmosphere -> Plant (Photosynthesis) */}
          <path d="M 150 44 L 88 96" fill="none" stroke={STROKE} strokeWidth="1.6" />
          <polygon points="84,100 94,97 88,90" fill={STROKE} />
          <text x="92" y="68" textAnchor="end" fontSize="9.5" fill={STROKE} fontWeight="bold">光合成</text>
          {/* Arrow: Plant -> Atmosphere (Respiration) */}
          <path d="M 116 102 L 166 54" fill="none" stroke={MUTED} strokeWidth="1.3" strokeDasharray="4 2" />
          <polygon points="170,50 161,53 166,59" fill={MUTED} />
          <text x="155" y="84" textAnchor="end" fontSize="9" fill={MUTED}>呼吸</text>
          {/* Arrow: Animal -> Atmosphere */}
          <path d="M 211 102 L 211 56" fill="none" stroke={MUTED} strokeWidth="1.3" strokeDasharray="4 2" />
          <polygon points="211,50 206,59 216,59" fill={MUTED} />
          <text x="217" y="80" textAnchor="start" fontSize="9" fill={MUTED}>呼吸</text>
          {/* Arrow: Plant -> Animal */}
          <line x1="140" y1="124" x2="160" y2="124" stroke={STROKE} strokeWidth="1.5" />
          <polygon points="166,124 157,119 157,129" fill={STROKE} />
          {/* Arrow: Fossil fuel -> Atmosphere */}
          <path d="M 337 102 L 278 46" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <polygon points="274,42 277,52 284,45" fill={STROKE} />
          <text x="326" y="68" textAnchor="start" fontSize="9.5" fill={STROKE} fontWeight="bold">CO₂排出</text>
        </svg>
      );

    case 'hydro_energy':
      return (
        <svg viewBox="0 0 430 155" className="w-full h-auto block" role="img" aria-label="ダムと水力発電のエネルギー変換">
          {/* Cloud & rain */}
          <ellipse cx="78" cy="26" rx="34" ry="13" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.3" />
          <text x="78" y="30" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">雲・雨</text>
          <line x1="64" y1="42" x2="60" y2="54" stroke={MUTED} strokeWidth="1.1" strokeDasharray="3 2" />
          <line x1="80" y1="42" x2="76" y2="54" stroke={MUTED} strokeWidth="1.1" strokeDasharray="3 2" />
          <line x1="96" y1="42" x2="92" y2="54" stroke={MUTED} strokeWidth="1.1" strokeDasharray="3 2" />
          {/* High mountain reservoir */}
          <rect x="28" y="62" width="112" height="36" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.4" />
          <text x="84" y="84" textAnchor="middle" fontSize="10" fill={STROKE} fontWeight="bold">ダム貯水（位置E）</text>
          {/* Penstock pipe */}
          <polygon points="140,62 174,62 174,132 140,132" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.6" />
          <polyline points="140,86 244,124" fill="none" stroke={STROKE} strokeWidth="6" />
          <polyline points="140,86 244,124" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          {/* Height indicator */}
          <line x1="196" y1="62" x2="196" y2="124" stroke={MUTED} strokeWidth="1" strokeDasharray="3 2" />
          <text x="202" y="96" textAnchor="start" fontSize="9.5" fill={STROKE}>落差 h</text>
          {/* Turbine / Generator */}
          <circle cx="256" cy="122" r="18" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.7" />
          <text x="256" y="126" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">発電機</text>
          {/* Transmission line -> house / bulb */}
          <polyline points="274,122 308,122 308,68 352,68" fill="none" stroke={STROKE} strokeWidth="1.5" />
          <polygon points="358,68 349,63 349,73" fill={STROKE} />
          <rect x="358" y="48" width="54" height="42" rx="4" fill="#FFFFFF" stroke={STROKE} strokeWidth="1.5" />
          <text x="385" y="66" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">電気E</text>
          <text x="385" y="81" textAnchor="middle" fontSize="8.5" fill={MUTED}>光・熱など</text>
          <text x="268" y="149" textAnchor="middle" fontSize="9.5" fill={MUTED}>（運動E → 電気E）</text>
        </svg>
      );

    case 'volcano_acid_rain':
      return (
        <svg viewBox="0 0 420 155" className="w-full h-auto block" role="img" aria-label="火山活動と酸性雨の模式図">
          {/* Volcano mountain */}
          <polygon points="24,132 96,68 122,68 194,132" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.6" />
          <path d="M 96 68 L 96 132 L 122 132 L 122 68 Z" fill="#CBD5E1" stroke={STROKE} strokeWidth="1.2" />
          <text x="109" y="120" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">マグマ</text>
          {/* Smoke / volcanic gases */}
          <ellipse cx="122" cy="40" rx="42" ry="15" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.3" />
          <text x="122" y="44" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">火山ガス・火山灰</text>
          {/* Wind arrow */}
          <line x1="168" y1="40" x2="238" y2="40" stroke={STROKE} strokeWidth="1.5" />
          <polygon points="244,40 235,35 235,45" fill={STROKE} />
          <text x="206" y="32" textAnchor="middle" fontSize="9" fill={MUTED}>風（化学変化）</text>
          {/* Acid rain cloud */}
          <ellipse cx="304" cy="42" rx="54" ry="17" fill={FILL_LIGHT} stroke={STROKE} strokeWidth="1.5" />
          <text x="304" y="46" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">酸性雨の雲</text>
          {/* Rain drops */}
          {[274, 294, 314, 334].map((x) => (
            <line key={x} x1={x} y1="62" x2={x - 8} y2="104" stroke={MUTED} strokeWidth="1.2" strokeDasharray="4 3" />
          ))}
          {/* Lake */}
          <rect x="242" y="112" width="142" height="20" rx="2" fill="#E2E8F0" stroke={STROKE} strokeWidth="1.4" />
          <text x="313" y="126" textAnchor="middle" fontSize="9.5" fill={STROKE} fontWeight="bold">湖水・土壌（酸性化）</text>
          {/* Ground line */}
          <line x1="16" y1="132" x2="404" y2="132" stroke={STROKE} strokeWidth="1.6" />
          <text x="109" y="148" textAnchor="middle" fontSize="9.5" fill={MUTED}>地震波（P波・S波）も発生</text>
        </svg>
      );

    default:
      return null;
  }
}

export function ScienceDiagram({ diagram, compact = false }: ScienceDiagramProps) {
  const widthPct = Math.min(Math.max(diagram.widthPercent ?? 76, 40), 100);

  if (diagram.kind === 'image' && !diagram.imageUrl) return null;
  if (diagram.kind === 'svg_preset' && !diagram.presetId) return null;

  return (
    <figure
      className={`mx-auto my-3 border border-[#CBD5E1] bg-white rounded-sm ${
        compact ? 'p-2' : 'p-3'
      } break-inside-avoid`}
      style={{ width: `${widthPct}%`, maxWidth: '100%' }}
    >
      {diagram.kind === 'image' && diagram.imageUrl ? (
        <img
          src={diagram.imageUrl}
          alt={diagram.caption || '問題の図'}
          className="w-full h-auto block mx-auto object-contain max-h-[260px]"
        />
      ) : (
        diagram.presetId && renderPresetSvg(diagram.presetId)
      )}
      {diagram.caption && (
        <figcaption className="mt-1.5 text-center text-[10px] text-[#334155] font-medium">
          {diagram.caption}
        </figcaption>
      )}
    </figure>
  );
}
