import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { CORRECT_SENTENCE_STEPS } from '../data/sundialData';
import { MaterialIllustration } from './MaterialIllustration';

interface Stage2BuildSundialProps {
  buildCompleted: boolean;
  onBuildCompleted: () => void;
  onProceedToShadowLab: () => void;
}

export const Stage2BuildSundial: React.FC<Stage2BuildSundialProps> = ({
  buildCompleted,
  onBuildCompleted,
  onProceedToShadowLab,
}) => {
  // 0 = need clay on plate
  // 1 = clay on plate, need pencil in clay
  // 2 = pencil in clay, need to move to sunny place
  // 3 = placed in sunny place, ready for Stage 3
  const [buildStep, setBuildStep] = useState<number>(buildCompleted ? 3 : 0);
  const [isDragOverPlate, setIsDragOverPlate] = useState(false);

  const hasClay = buildStep >= 1;
  const hasPencil = buildStep >= 2;
  const isInSunnyPlace = buildStep >= 3;

  const activeSentence = CORRECT_SENTENCE_STEPS[Math.min(buildStep, 2)];

  const advanceStep = () => {
    setIsDragOverPlate(false);
    if (buildStep === 0) {
      setBuildStep(1);
    } else if (buildStep === 1) {
      setBuildStep(2);
    } else if (buildStep === 2) {
      setBuildStep(3);
      onBuildCompleted();
    }
  };

  const handleDropOnPlate = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverPlate(false);
    const droppedPart = e.dataTransfer.getData('text/plain');
    if (buildStep === 0 && droppedPart === 'clay') advanceStep();
    if (buildStep === 1 && droppedPart === 'pencil') advanceStep();
    if (buildStep === 2 && droppedPart === 'sun') advanceStep();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Stage (8 cols) */}
        <section
          aria-labelledby="build-stage-heading"
          className={`lg:col-span-8 rounded-xl border border-slate-200 overflow-hidden flex flex-col transition-colors duration-500 ${
            isInSunnyPlace
              ? 'bg-gradient-to-b from-sky-50 via-amber-50/40 to-amber-100/50'
              : 'workbench-grid'
          }`}
        >
          {/* Stage Top Banner */}
          <div className="bg-white/95 border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-sky-700 uppercase tracking-wide">
                {isInSunnyPlace ? 'Ready for Testing' : `Step ${buildStep + 1} of 3 · Build & Place`}
              </div>
              <h1 id="build-stage-heading" className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {isInSunnyPlace
                  ? 'Your Sundial Is Built and in a Sunny Place!'
                  : `${buildStep + 1}. ${activeSentence.text}`}
              </h1>
            </div>
            <div className="text-sm font-medium text-slate-600 font-mono-tabular">
              {buildStep} / 3 built
            </div>
          </div>

          {/* Interactive Workbench SVG Canvas */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOverPlate(true);
            }}
            onDragLeave={() => setIsDragOverPlate(false)}
            onDrop={handleDropOnPlate}
            onClick={() => {
              if (buildStep < 3) advanceStep();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && buildStep < 3) {
                e.preventDefault();
                advanceStep();
              }
            }}
            aria-label={
              buildStep === 0
                ? 'Paper plate target: click or drop modeling clay in the center'
                : buildStep === 1
                  ? 'Clay target: click or drop pencil into the clay'
                  : buildStep === 2
                    ? 'Sundial ready: click to leave the sundial in a sunny place'
                    : 'Completed sundial in a sunny place'
            }
            className="flex-1 min-h-[420px] sm:min-h-[480px] relative flex items-center justify-center p-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-inset"
          >
            {/* Sunny Place Glow & Sun rays when Step 3 completed */}
            {isInSunnyPlace && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="absolute top-4 right-6 flex items-center gap-2 text-amber-700 font-semibold text-sm pointer-events-none"
              >
                <Sun className="w-6 h-6 text-amber-500 fill-amber-300" aria-hidden="true" />
                <span>Sunny Spot</span>
              </motion.div>
            )}

            <svg
              viewBox="0 0 520 400"
              className="w-full max-w-[540px] h-auto select-none drop-shadow-sm"
            >
              {/* Wooden outdoor table / lab mat under plate */}
              <ellipse
                cx="260"
                cy="252"
                rx="192"
                ry="112"
                fill={isInSunnyPlace ? '#fde68a' : '#e2e8f0'}
                opacity={isInSunnyPlace ? '0.45' : '0.6'}
              />

              {/* Compass markers appear once placed in sunny spot */}
              {isInSunnyPlace && (
                <g className="font-mono-tabular text-sm font-bold" fill="#475569">
                  <text x="260" y="104" textAnchor="middle">N</text>
                  <text x="456" y="246" textAnchor="middle">E</text>
                  <text x="260" y="380" textAnchor="middle">S</text>
                  <text x="64" y="246" textAnchor="middle">W</text>
                </g>
              )}

              {/* 2.5D Tilted Paper Plate */}
              <g>
                {/* Plate drop shadow */}
                <ellipse cx="260" cy="252" rx="168" ry="96" fill="#94a3b8" opacity="0.35" />
                {/* Outer fluted paper plate */}
                <ellipse
                  cx="260"
                  cy="242"
                  rx="168"
                  ry="94"
                  fill="#ffffff"
                  stroke={isDragOverPlate ? '#0284c7' : '#94a3b8'}
                  strokeWidth={isDragOverPlate ? '3.5' : '2.5'}
                />
                {/* Fluted rim ticks */}
                <ellipse
                  cx="260"
                  cy="242"
                  rx="154"
                  ry="84"
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="4"
                  strokeDasharray="4 7"
                />
                {/* Inner flat dish */}
                <ellipse
                  cx="260"
                  cy="245"
                  rx="124"
                  ry="66"
                  fill="#f8fafc"
                  stroke="#cbd5e1"
                  strokeWidth="1.5"
                />
              </g>

              {/* Step 1 Target ring when waiting for clay */}
              {buildStep === 0 && (
                <g>
                  <ellipse
                    cx="260"
                    cy="245"
                    rx="42"
                    ry="22"
                    fill="#ffedd5"
                    stroke="#ea580c"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <text
                    x="260"
                    y="249"
                    textAnchor="middle"
                    fill="#9a3412"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Clay Here
                  </text>
                </g>
              )}

              {/* Clay Mound placed in center */}
              {hasClay && (
                <motion.g
                  initial={{ scale: 0.4, opacity: 0, y: -25 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  style={{ transformOrigin: '260px 245px' }}
                >
                  <ellipse cx="260" cy="250" rx="34" ry="15" fill="#c2410c" opacity="0.25" />
                  <path
                    d="M226 246 C226 226, 240 214, 260 214 C280 214, 294 226, 294 246 C294 253, 279 257, 260 257 C241 257, 226 253, 226 246 Z"
                    fill="#f97316"
                    stroke="#c2410c"
                    strokeWidth="2"
                  />
                  <path
                    d="M238 232 C243 224, 252 221, 260 222"
                    fill="none"
                    stroke="#fdba74"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </motion.g>
              )}

              {/* Step 2 Target indicator on clay when waiting for pencil */}
              {buildStep === 1 && (
                <g>
                  <line
                    x1="260"
                    y1="100"
                    x2="260"
                    y2="210"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  <circle cx="260" cy="218" r="7" fill="#bae6fd" stroke="#0284c7" strokeWidth="2.5" />
                  <rect x="195" y="72" width="130" height="26" rx="6" fill="#0284c7" />
                  <text
                    x="260"
                    y="89"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Push Pencil Here
                  </text>
                </g>
              )}

              {/* Soft shadow cast once pencil is in sunny place */}
              {isInSunnyPlace && (
                <motion.polygon
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.32 }}
                  points="256,240 264,240 214,196 208,199"
                  fill="#0f172a"
                />
              )}

              {/* Pencil standing upright in clay */}
              {hasPencil && (
                <motion.g
                  initial={{ y: -70, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                >
                  {/* Pencils tip buried in clay (collar visible) */}
                  <ellipse cx="260" cy="222" rx="7" ry="3.5" fill="#9a3412" opacity="0.45" />
                  {/* Wooden sharpened collar peeking out */}
                  <polygon points="254,210 266,210 263,222 257,222" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.5" />
                  {/* Yellow pencil shaft */}
                  <rect x="254" y="102" width="12" height="108" fill="#facc15" stroke="#ca8a04" strokeWidth="1.75" />
                  <line x1="258" y1="102" x2="258" y2="210" stroke="#eab308" strokeWidth="1.5" />
                  <line x1="262" y1="102" x2="262" y2="210" stroke="#fef08a" strokeWidth="1.5" />
                  {/* Metal ferrule */}
                  <rect x="254" y="93" width="12" height="9" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
                  {/* Pink eraser */}
                  <path
                    d="M254 93 L254 83 C254 80, 266 80, 266 83 L266 93 Z"
                    fill="#fb7185"
                    stroke="#be123c"
                    strokeWidth="1.5"
                  />
                </motion.g>
              )}
            </svg>

            {/* Bottom interactive hint bar */}
            {buildStep < 3 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/95 border border-slate-200 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs whitespace-nowrap">
                {buildStep === 0 && 'Tap the plate or drag the Clay onto the center'}
                {buildStep === 1 && 'Tap the clay or drag the Pencil straight into the clay'}
                {buildStep === 2 && 'Tap the sundial to move it into a sunny place'}
              </div>
            )}
          </div>
        </section>

        {/* Right Control & Concept Deck (4 cols) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">Your Experiment Plan</h2>
              <p className="text-sm text-slate-600 mt-1">
                Follow steps 1 to 3 in order to build your sundial.
              </p>
            </div>

            {/* Ordered Sentence Frames Progress */}
            <ol className="space-y-2.5">
              {CORRECT_SENTENCE_STEPS.map((step, idx) => {
                const isDone = idx < buildStep;
                const isCurrent = idx === buildStep;
                return (
                  <li
                    key={step.id}
                    className={`rounded-lg border p-3 flex items-start gap-3 transition-colors ${
                      isDone
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : isCurrent
                          ? 'bg-sky-50 border-sky-300 text-slate-900'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center text-xs font-bold font-mono-tabular mt-0.5 ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : step.correctOrder}
                    </span>
                    <span className="text-sm font-semibold leading-snug">{step.text}</span>
                  </li>
                );
              })}
            </ol>

            {/* Draggable / Clickable Active Tool Card */}
            {buildStep < 3 ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Next Action
                </div>

                {buildStep === 0 && (
                  <div
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', 'clay')}
                    className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3 cursor-grab active:cursor-grabbing"
                  >
                    <MaterialIllustration component="clay" className="w-12 h-12 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900 text-sm">Modeling Clay</div>
                      <div className="text-xs text-slate-500">Drag onto plate or tap below</div>
                    </div>
                  </div>
                )}

                {buildStep === 1 && (
                  <div
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', 'pencil')}
                    className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3 cursor-grab active:cursor-grabbing"
                  >
                    <MaterialIllustration component="pencil" className="w-12 h-12 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900 text-sm">Pencil Pointer</div>
                      <div className="text-xs text-slate-500">Drag into clay or tap below</div>
                    </div>
                  </div>
                )}

                {buildStep === 2 && (
                  <div
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', 'sun')}
                    className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-3 cursor-grab active:cursor-grabbing"
                  >
                    <div className="w-12 h-12 shrink-0 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                      <Sun className="w-7 h-7 text-amber-500 fill-amber-300" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900 text-sm">Sunny Window / Yard</div>
                      <div className="text-xs text-slate-500">Needs bright light for shadows</div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={advanceStep}
                  className="w-full py-3 px-4 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                >
                  {buildStep === 0 && 'Put Clay on Plate'}
                  {buildStep === 1 && 'Push Pencil into Clay'}
                  {buildStep === 2 && 'Leave in a Sunny Place'}
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>Build Complete! Ready for Step 4.</span>
                </div>
                <p className="text-sm text-emerald-900/90 leading-snug">
                  Now use the Torch to act like the Sun moving across the sky and mark the shadows!
                </p>
                <button
                  type="button"
                  onClick={onProceedToShadowLab}
                  className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <span>Open Torch &amp; Shadow Lab</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Science Tip */}
          <div className="border-t border-slate-200 pt-4 space-y-1.5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Science Note
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isInSunnyPlace
                ? CORRECT_SENTENCE_STEPS[2].scienceTip
                : activeSentence.scienceTip}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
