import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Lightbulb,
  MoveHorizontal,
  Pause,
  Pencil,
  Play,
  RotateCw,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  calculateTorchGeometry,
  CORRECT_SENTENCE_STEPS,
  hourToTorchAzimuth,
} from '../data/sundialData';
import { DayPeriod, ShadowMark } from '../types/experiment';

function polarToXY(cx: number, cy: number, azimuthDeg: number, radius: number) {
  const rad = ((azimuthDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

const CHALLENGE_TARGETS = [
  {
    targetAzimuth: hourToTorchAzimuth(9),
    label: '9:00 AM (Morning)',
    hint: 'In the morning, shine the flashlight from the East (right) so the shadow points West (left)!',
  },
  {
    targetAzimuth: hourToTorchAzimuth(12),
    label: '12:00 PM (Noon)',
    hint: 'At noon, move the flashlight to the South (bottom) so the shadow points North (up)!',
  },
  {
    targetAzimuth: hourToTorchAzimuth(16),
    label: '4:00 PM (Afternoon)',
    hint: 'In the afternoon, shine the flashlight from the West (left) so the shadow points East (right)!',
  },
];

const MIN_TORCH_RADIUS = 158; // Near (right beside plate edge)
const MAX_TORCH_RADIUS = 236; // Far

export const Stage3ShadowLab: React.FC = () => {
  // Start at 9:00 AM (135° SE) at Medium distance (0.45)
  const [torchAzimuth, setTorchAzimuth] = useState<number>(hourToTorchAzimuth(9));
  const [distanceRatio, setDistanceRatio] = useState<number>(0.45);
  const [torchOn, setTorchOn] = useState<boolean>(true);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [marks, setMarks] = useState<ShadowMark[]>([]);
  const [markNotice, setMarkNotice] = useState<string | null>(null);
  const [isDraggingTorch, setIsDraggingTorch] = useState<boolean>(false);

  // Mystery Time Challenge state
  const [challengeActive, setChallengeActive] = useState<boolean>(false);
  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [challengeFeedback, setChallengeFeedback] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);
  const [challengesCleared, setChallengesCleared] = useState<number>(0);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const geometry = calculateTorchGeometry(torchAzimuth, distanceRatio);
  const cx = 340;
  const cy = 270;
  const plateRadius = 134;

  const hasMorningMark = marks.some((m) => m.period === 'morning');
  const hasAfternoonMark = marks.some((m) => m.period === 'afternoon');
  const experimentComplete = hasMorningMark && hasAfternoonMark;

  // Smooth full 360° rotation when Spin 360° is active
  useEffect(() => {
    if (!isSpinning) return;
    let rafId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setTorchAzimuth((prev) => (prev + dt * 42) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSpinning]);

  const updateTorchFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = 680 / rect.width;
    const scaleY = 540 / rect.height;
    const svgX = (clientX - rect.left) * scaleX;
    const svgY = (clientY - rect.top) * scaleY;

    const dx = svgX - cx;
    const dy = svgY - cy;

    // Full 360° angle around center
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    deg = ((deg % 360) + 360) % 360;

    // Near <-> Far radial distance from center
    const rawRadius = Math.hypot(dx, dy);
    const clampedRadius = Math.max(MIN_TORCH_RADIUS, Math.min(MAX_TORCH_RADIUS, rawRadius));
    const nextDistanceRatio =
      (clampedRadius - MIN_TORCH_RADIUS) / (MAX_TORCH_RADIUS - MIN_TORCH_RADIUS);

    setTorchAzimuth(Math.round(deg));
    setDistanceRatio(Number(nextDistanceRatio.toFixed(2)));
  };

  const handleMarkShadow = () => {
    if (!torchOn) {
      setMarkNotice('Turn the torch ON first so the pencil makes a shadow!');
      return;
    }

    const duplicate = marks.find((m) => {
      const angleDiff = Math.abs(m.torchAzimuthDeg - geometry.torchAzimuthDeg);
      const wrappedDiff = Math.min(angleDiff, 360 - angleDiff);
      return wrappedDiff < 8;
    });

    if (duplicate) {
      setMarkNotice(`You already marked ${duplicate.timeLabel}! Move the flashlight to another spot.`);
      return;
    }

    const newMark: ShadowMark = {
      id: `${Date.now()}-${geometry.torchAzimuthDeg}`,
      torchAzimuthDeg: geometry.torchAzimuthDeg,
      hour: geometry.hour,
      timeLabel: geometry.timeLabel,
      period: geometry.period,
      shadowAzimuthDeg: geometry.shadowAzimuthDeg,
      lengthPx: geometry.lengthPx,
    };

    setMarks((prev) => [...prev, newMark]);
    const periodWord =
      geometry.period === 'morning'
        ? 'Morning'
        : geometry.period === 'afternoon'
          ? 'Afternoon'
          : geometry.period === 'noon'
            ? 'Noon'
            : 'North Side';
    setMarkNotice(
      `Marked ${geometry.timeLabel} (${periodWord}) · ${geometry.lengthCategory} shadow pointing ${geometry.compassDirection}!`
    );
  };

  const handleRemoveMark = (id: string) => {
    setMarks((prev) => prev.filter((m) => m.id !== id));
    setMarkNotice(null);
  };

  const handleCheckChallenge = () => {
    if (!torchOn) {
      setChallengeFeedback({
        passed: false,
        message: 'Turn the torch ON so you can see where the shadow falls!',
      });
      return;
    }
    const target = CHALLENGE_TARGETS[challengeIdx];
    const diff = Math.abs(torchAzimuth - target.targetAzimuth);
    const wrappedDiff = Math.min(diff, 360 - diff);
    if (wrappedDiff <= 12) {
      setChallengesCleared((c) => Math.max(c, challengeIdx + 1));
      setChallengeFeedback({
        passed: true,
        message: `Spot on! At ${target.label}, the shadow points ${geometry.compassDirection}.`,
      });
    } else {
      setChallengeFeedback({
        passed: false,
        message: `Not quite yet! ${target.hint}`,
      });
    }
  };

  const torchRadius =
    MIN_TORCH_RADIUS + distanceRatio * (MAX_TORCH_RADIUS - MIN_TORCH_RADIUS);
  const torchPos = polarToXY(cx, cy, torchAzimuth, torchRadius);
  const torchAngleToCenter =
    (Math.atan2(cy - torchPos.y, cx - torchPos.x) * 180) / Math.PI;

  // Live shadow geometry
  const shadowTip = polarToXY(cx, cy, geometry.shadowAzimuthDeg, geometry.lengthPx);
  const shadowBaseLeft = polarToXY(cx, cy, geometry.shadowAzimuthDeg - 90, 5.5);
  const shadowBaseRight = polarToXY(cx, cy, geometry.shadowAzimuthDeg + 90, 5.5);
  const shadowTipLeft = polarToXY(shadowTip.x, shadowTip.y, geometry.shadowAzimuthDeg - 90, 2.5);
  const shadowTipRight = polarToXY(shadowTip.x, shadowTip.y, geometry.shadowAzimuthDeg + 90, 2.5);

  // Volumetric beam cone widens slightly when flashlight is Far and tightens when Near
  const beamHalfWidth = 64 + distanceRatio * 36;
  const beamSideA = polarToXY(cx, cy, torchAzimuth - 90, beamHalfWidth);
  const beamSideB = polarToXY(cx, cy, torchAzimuth + 90, beamHalfWidth);

  const periodColors: Record<DayPeriod, { stroke: string; fill: string; text: string; badge: string }> = {
    morning: { stroke: '#0284c7', fill: '#0284c7', text: '#0369a1', badge: 'Morning (AM)' },
    noon: { stroke: '#d97706', fill: '#d97706', text: '#b45309', badge: 'Noon' },
    afternoon: { stroke: '#ea580c', fill: '#ea580c', text: '#c2410c', badge: 'Afternoon (PM)' },
    north: { stroke: '#4f46e5', fill: '#4f46e5', text: '#4338ca', badge: 'Custom Angle' },
  };

  const currentTarget = CHALLENGE_TARGETS[challengeIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Sundial & Flashlight Stage (8 cols) */}
        <section
          aria-labelledby="shadow-lab-heading"
          className={`lg:col-span-8 rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-colors duration-300 ${
            torchOn ? 'bg-slate-100' : 'bg-slate-800'
          }`}
        >
          {/* Stage Header */}
          <div className="bg-white border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                Step 4 of 4 · 360° Torch &amp; Distance Lab
              </div>
              <h1 id="shadow-lab-heading" className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                4. {CORRECT_SENTENCE_STEPS[3].text}
              </h1>
            </div>

            {/* Live Angle, Distance & Shadow Readout */}
            <div className="flex items-center gap-4 text-sm font-medium text-slate-700">
              <div className="text-right">
                <div className="text-xs text-slate-500">
                  {geometry.isSolarArc ? 'Sun Time · Angle' : 'Torch Angle'}
                </div>
                <div className="font-mono-tabular font-bold text-base text-slate-900">
                  {challengeActive
                    ? 'Mystery Time'
                    : geometry.isSolarArc
                      ? `${geometry.timeLabel} · ${geometry.torchAzimuthDeg}°`
                      : `${geometry.torchAzimuthDeg}°`}
                </div>
              </div>
              <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
              <div>
                <div className="text-xs text-slate-500">Distance · Shadow</div>
                <div className="font-semibold text-slate-900">
                  {geometry.distanceLabel} ({geometry.distanceCm} cm) · {geometry.lengthCategory}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Canvas */}
          <div className="relative flex-1 min-h-[460px] sm:min-h-[520px] flex items-center justify-center p-3 sm:p-4 select-none">
            <svg
              ref={svgRef}
              viewBox="0 0 680 540"
              className="w-full max-w-[660px] h-auto touch-none"
              onPointerMove={(e) => {
                if (isDraggingTorch) {
                  updateTorchFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={() => setIsDraggingTorch(false)}
              onPointerCancel={() => setIsDraggingTorch(false)}
            >
              <defs>
                <radialGradient id="plateGlow" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor="#fef9c3" stopOpacity={geometry.beamOpacity * 1.4} />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Outdoor / Lab Surface Mat */}
              <rect
                x="14"
                y="14"
                width="652"
                height="512"
                rx="20"
                fill={torchOn ? '#f8fafc' : '#1e293b'}
                stroke={torchOn ? '#cbd5e1' : '#334155'}
                strokeWidth="2"
              />

              {/* Full 360° Near & Far Orbit Guides */}
              <circle
                cx={cx}
                cy={cy}
                r={MAX_TORCH_RADIUS}
                fill="none"
                stroke={torchOn ? '#e2e8f0' : '#334155'}
                strokeWidth="1.5"
                strokeDasharray="5 6"
              />
              <circle
                cx={cx}
                cy={cy}
                r={(MIN_TORCH_RADIUS + MAX_TORCH_RADIUS) / 2}
                fill="none"
                stroke={torchOn ? '#cbd5e1' : '#475569'}
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <circle
                cx={cx}
                cy={cy}
                r={MIN_TORCH_RADIUS}
                fill="none"
                stroke={torchOn ? '#e2e8f0' : '#334155'}
                strokeWidth="1.5"
                strokeDasharray="5 6"
              />

              {/* Subtle Daytime Sun Arc Highlight (East -> South -> West) */}
              <path
                d={`M ${cx + (MIN_TORCH_RADIUS + MAX_TORCH_RADIUS) / 2} ${cy} A ${(MIN_TORCH_RADIUS + MAX_TORCH_RADIUS) / 2} ${(MIN_TORCH_RADIUS + MAX_TORCH_RADIUS) / 2} 0 0 1 ${cx - (MIN_TORCH_RADIUS + MAX_TORCH_RADIUS) / 2} ${cy}`}
                fill="none"
                stroke={torchOn ? '#f59e0b' : '#b45309'}
                strokeWidth="2.5"
                strokeDasharray="6 6"
                opacity="0.45"
              />

              {/* Directional Guide Labels */}
              <g fontSize="11" fontWeight="700" fill={torchOn ? '#64748b' : '#94a3b8'}>
                <text x={cx} y="34" textAnchor="middle">North (0°)</text>
                <text x={cx + MAX_TORCH_RADIUS + 14} y={cy + 4} textAnchor="start">East · AM</text>
                <text x={cx} y={518} textAnchor="middle">South · Noon (180°)</text>
                <text x={cx - MAX_TORCH_RADIUS - 14} y={cy + 4} textAnchor="end">West · PM</text>
              </g>

              {/* Paper Plate */}
              <g onClick={handleMarkShadow} className="cursor-pointer">
                <circle cx={cx} cy={cy + 5} r={plateRadius + 2} fill="#0f172a" opacity={torchOn ? '0.12' : '0.45'} />
                <circle
                  cx={cx}
                  cy={cy}
                  r={plateRadius}
                  fill={torchOn ? '#ffffff' : '#cbd5e1'}
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={plateRadius - 12}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="4"
                  strokeDasharray="4 6.5"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={plateRadius - 32}
                  fill={torchOn ? '#f8fafc' : '#94a3b8'}
                  stroke="#e2e8f0"
                  strokeWidth="1.5"
                />

                {torchOn && <circle cx={cx} cy={cy} r={plateRadius - 2} fill="url(#plateGlow)" />}

                {/* Compass marks on plate rim */}
                <g className="font-mono-tabular" fontSize="12" fontWeight="700" fill="#475569">
                  <text x={cx} y={cy - plateRadius + 24} textAnchor="middle">N</text>
                  <text x={cx + plateRadius - 20} y={cy + 4} textAnchor="middle">E</text>
                  <text x={cx} y={cy + plateRadius - 16} textAnchor="middle">S</text>
                  <text x={cx - plateRadius + 20} y={cy + 4} textAnchor="middle">W</text>
                </g>
              </g>

              {/* Volumetric Torch Light Cone (opacity & spread respond to Near vs Far) */}
              {torchOn && (
                <polygon
                  points={`${torchPos.x},${torchPos.y} ${beamSideA.x},${beamSideA.y} ${beamSideB.x},${beamSideB.y}`}
                  fill="#fde047"
                  opacity={geometry.beamOpacity}
                  className="pointer-events-none"
                />
              )}

              {/* Saved Permanent Shadow Marks on Plate */}
              {marks.map((mark) => {
                const clampedMarkLen = Math.min(plateRadius - 14, mark.lengthPx);
                const end = polarToXY(cx, cy, mark.shadowAzimuthDeg, clampedMarkLen);
                const labelPos = polarToXY(
                  cx,
                  cy,
                  mark.shadowAzimuthDeg,
                  Math.min(plateRadius - 14, clampedMarkLen + 16)
                );
                const style = periodColors[mark.period];
                return (
                  <g key={mark.id} className="pointer-events-none">
                    <line
                      x1={cx}
                      y1={cy}
                      x2={end.x}
                      y2={end.y}
                      stroke={style.stroke}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="5 4"
                    />
                    <circle cx={end.x} cy={end.y} r="5" fill={style.fill} stroke="#ffffff" strokeWidth="1.5" />
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 4}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      className="font-mono-tabular"
                      stroke="#ffffff"
                      strokeWidth="3.5"
                      paintOrder="stroke"
                      fill={style.text}
                    >
                      {mark.timeLabel}
                    </text>
                  </g>
                );
              })}

              {/* Dynamic Real-Time Shadow cast by Pencil */}
              {torchOn && (
                <g className="pointer-events-none">
                  <polygon
                    points={`${shadowBaseLeft.x},${shadowBaseLeft.y} ${shadowTipLeft.x},${shadowTipLeft.y} ${shadowTipRight.x},${shadowTipRight.y} ${shadowBaseRight.x},${shadowBaseRight.y}`}
                    fill="#0f172a"
                    opacity={geometry.shadowOpacity}
                  />
                  <circle cx={shadowTip.x} cy={shadowTip.y} r="3" fill="#0f172a" opacity={geometry.shadowOpacity} />
                </g>
              )}

              {/* Center Clay Mound & Upright Pencil (Gnomon) */}
              <g className="pointer-events-none">
                <ellipse cx={cx} cy={cy + 3} rx="21" ry="11" fill="#c2410c" opacity="0.3" />
                <circle cx={cx} cy={cy} r="18" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
                <path
                  d={`M ${cx - 9} ${cy - 5} Q ${cx} ${cy - 12} ${cx + 8} ${cy - 6}`}
                  fill="none"
                  stroke="#fdba74"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <rect
                  x={cx - 4.5}
                  y={cy - 42}
                  width="9"
                  height="40"
                  rx="2"
                  fill="#facc15"
                  stroke="#ca8a04"
                  strokeWidth="1.5"
                />
                <rect
                  x={cx - 4.5}
                  y={cy - 48}
                  width="9"
                  height="6"
                  fill="#cbd5e1"
                  stroke="#64748b"
                  strokeWidth="1.2"
                />
                <rect
                  x={cx - 4.5}
                  y={cy - 54}
                  width="9"
                  height="6"
                  rx="2"
                  fill="#fb7185"
                  stroke="#be123c"
                  strokeWidth="1.2"
                />
              </g>

              {/* Draggable Flashlight (Full 360° Rotation + Near/Far Radial Drag) */}
              <g
                transform={`translate(${torchPos.x}, ${torchPos.y}) rotate(${torchAngleToCenter + 90})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setIsSpinning(false);
                  setIsDraggingTorch(true);
                  (e.currentTarget as Element).setPointerCapture(e.pointerId);
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <circle cx="0" cy="0" r="36" fill="transparent" />
                {torchOn && (
                  <circle
                    cx="0"
                    cy="-16"
                    r={18 + (1 - distanceRatio) * 6}
                    fill="#fef08a"
                    opacity={0.35 + (1 - distanceRatio) * 0.25}
                  />
                )}
                <polygon
                  points="-13,-14 13,-14 8,0 -8,0"
                  fill="#f59e0b"
                  stroke="#b45309"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <ellipse
                  cx="0"
                  cy="-14"
                  rx="13"
                  ry="3.5"
                  fill={torchOn ? '#fef08a' : '#e2e8f0'}
                  stroke="#b45309"
                  strokeWidth="1.5"
                />
                <rect
                  x="-7.5"
                  y="0"
                  width="15"
                  height="30"
                  rx="3.5"
                  fill="#0284c7"
                  stroke="#0369a1"
                  strokeWidth="1.75"
                />
                <rect
                  x="-3"
                  y="7"
                  width="6"
                  height="8"
                  rx="1.5"
                  fill={torchOn ? '#fde047' : '#e2e8f0'}
                  stroke="#0f172a"
                  strokeWidth="1"
                />
              </g>
            </svg>

            {/* Bottom Interactive Hint */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/95 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs whitespace-nowrap">
              Drag the flashlight 360° around the plate or pull it Near and Far
            </div>
          </div>
        </section>

        {/* Right Control & Concept Deck (4 cols) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Flashlight Controls Header + Power Switch */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Flashlight Controls
              </h2>
              <button
                type="button"
                onClick={() => setTorchOn((on) => !on)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  torchOn
                    ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{torchOn ? 'Torch ON' : 'Torch OFF'}</span>
              </button>
            </div>

            {/* Full 360° Rotation Slider */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
                <label htmlFor="torch-angle-slider" className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <RotateCw className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                  <span>Full Rotation (360°)</span>
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {challengeActive ? 'Hidden' : `${geometry.torchAzimuthDeg}° · ${geometry.torchDirection}`}
                </span>
              </div>
              <input
                id="torch-angle-slider"
                type="range"
                min={0}
                max={359}
                step={1}
                value={Math.round(torchAzimuth) % 360}
                onChange={(e) => {
                  setIsSpinning(false);
                  setTorchAzimuth(parseFloat(e.target.value));
                }}
                className="w-full sun-slider cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-medium text-slate-500 mt-1 font-mono-tabular">
                <span>0° N</span>
                <span>90° E</span>
                <span>180° S</span>
                <span>270° W</span>
                <span>360° N</span>
              </div>
            </div>

            {/* Near <-> Far Distance Slider */}
            <div className="pt-1">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
                <label htmlFor="torch-distance-slider" className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <MoveHorizontal className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  <span>Distance (Near ↔ Far)</span>
                </label>
                <span className="font-mono-tabular text-slate-900 font-semibold">
                  {geometry.distanceLabel} ({geometry.distanceCm} cm)
                </span>
              </div>
              <input
                id="torch-distance-slider"
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={distanceRatio}
                onChange={(e) => setDistanceRatio(parseFloat(e.target.value))}
                className="w-full sun-slider cursor-pointer"
              />
              <div className="grid grid-cols-3 gap-1.5 mt-2">
                {[
                  { label: 'Near (10 cm)', val: 0 },
                  { label: 'Medium (25 cm)', val: 0.5 },
                  { label: 'Far (40 cm)', val: 1 },
                ].map((preset) => {
                  const active = Math.abs(distanceRatio - preset.val) < 0.16;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setDistanceRatio(preset.val)}
                      className={`py-1.5 px-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Sun & Angle Presets + Spin 360° */}
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsSpinning(false);
                  setTorchAzimuth(hourToTorchAzimuth(9));
                }}
                className="py-2 px-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-sky-50 hover:text-sky-800 border border-slate-200 text-slate-700 transition-colors flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <Sunrise className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                <span>9 AM</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSpinning(false);
                  setTorchAzimuth(hourToTorchAzimuth(12));
                }}
                className="py-2 px-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-amber-50 hover:text-amber-800 border border-slate-200 text-slate-700 transition-colors flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <Sun className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                <span>12 PM</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSpinning(false);
                  setTorchAzimuth(hourToTorchAzimuth(15.5));
                }}
                className="py-2 px-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-orange-50 hover:text-orange-800 border border-slate-200 text-slate-700 transition-colors flex flex-col items-center gap-0.5 cursor-pointer"
              >
                <Sunset className="w-3.5 h-3.5 text-orange-600" aria-hidden="true" />
                <span>3:30 PM</span>
              </button>
              <button
                type="button"
                onClick={() => setIsSpinning((p) => !p)}
                className="py-2 px-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex flex-col items-center gap-0.5 cursor-pointer"
              >
                {isSpinning ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isSpinning ? 'Pause' : 'Spin 360°'}</span>
              </button>
            </div>

            {/* Mark Shadow Button */}
            {!challengeActive && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleMarkShadow}
                  className="w-full py-3 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm sm:text-base transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                  <span>Mark {geometry.timeLabel} Shadow</span>
                </button>

                {markNotice && (
                  <p className="text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                    {markNotice}
                  </p>
                )}
              </div>
            )}

            {/* Step 4 Checklist & Recorded Marks */}
            {!challengeActive && (
              <div className="space-y-2.5 border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Shadow Checklist
                  </h3>
                  {marks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMarks([]);
                        setMarkNotice(null);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      Clear Marks
                    </button>
                  )}
                </div>

                <div className="space-y-1.5 text-sm">
                  <div
                    className={`flex items-center gap-2.5 p-2 rounded-lg border ${
                      hasMorningMark
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${hasMorningMark ? 'text-emerald-600' : 'text-slate-300'}`}
                      aria-hidden="true"
                    />
                    <span className="font-medium">Mark a shadow in the morning (AM)</span>
                  </div>

                  <div
                    className={`flex items-center gap-2.5 p-2 rounded-lg border ${
                      hasAfternoonMark
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${hasAfternoonMark ? 'text-emerald-600' : 'text-slate-300'}`}
                      aria-hidden="true"
                    />
                    <span className="font-medium">Mark a shadow in the afternoon (PM)</span>
                  </div>
                </div>

                {marks.length > 0 && (
                  <ul className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {marks.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5"
                      >
                        <span className="font-semibold text-slate-800 font-mono-tabular">
                          {m.timeLabel} · {periodColors[m.period].badge}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveMark(m.id)}
                          aria-label={`Delete ${m.timeLabel} mark`}
                          className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Discovery Card + Mystery Time Challenge */}
            {experimentComplete && !challengeActive && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-2.5">
                <div className="flex items-center gap-2 font-display font-bold text-emerald-950 text-base">
                  <Compass className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Experiment Complete!</span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Moving the flashlight <strong>around 360°</strong> swings the shadow opposite the light, and bringing it <strong>near</strong> makes the shadow longer and darker!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setChallengeActive(true);
                    setChallengeIdx(0);
                    setChallengeFeedback(null);
                    setTorchAzimuth(180);
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>Try Mystery Time Challenge</span>
                </button>
              </div>
            )}

            {/* Mystery Time Challenge Panel */}
            {challengeActive && (
              <div className="rounded-lg border border-sky-200 bg-sky-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-800 uppercase tracking-wide">
                    Challenge {challengeIdx + 1} of {CHALLENGE_TARGETS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setChallengeActive(false)}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Back to Lab
                  </button>
                </div>

                <p className="font-display text-base font-bold text-slate-900">
                  Move the flashlight so the sundial shows {currentTarget.label}!
                </p>

                {challengeFeedback && (
                  <p
                    className={`text-xs font-medium rounded-md p-2.5 border ${
                      challengeFeedback.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    {challengeFeedback.message}
                  </p>
                )}

                {challengeFeedback?.passed ? (
                  challengeIdx < CHALLENGE_TARGETS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setChallengeIdx((i) => i + 1);
                        setChallengeFeedback(null);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                    >
                      Next Challenge
                    </button>
                  ) : (
                    <div className="text-sm font-semibold text-emerald-800">
                      All {challengesCleared} challenges cleared! You are a Sundial Scientist!
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={handleCheckChallenge}
                    className="w-full py-2.5 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Check My Flashlight ({geometry.torchAzimuthDeg}°)
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
