import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  Shuffle,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CORRECT_SENTENCE_STEPS,
  EXPERIMENT_MATERIALS,
  INITIAL_SHUFFLED_IDS,
} from '../data/sundialData';
import { SentenceStep, StepId } from '../types/experiment';
import { MaterialIllustration } from './MaterialIllustration';

interface Stage1OrderStepsProps {
  orderCompleted: boolean;
  onOrderVerified: () => void;
  onProceedToBuild: () => void;
}

export const Stage1OrderSteps: React.FC<Stage1OrderStepsProps> = ({
  orderCompleted,
  onOrderVerified,
  onProceedToBuild,
}) => {
  // 4 slots indexed 0..3; null when empty
  const [slots, setSlots] = useState<(StepId | null)[]>(() =>
    orderCompleted ? ['step1', 'step2', 'step3', 'step4'] : [null, null, null, null]
  );
  const [trayIds, setTrayIds] = useState<StepId[]>(() =>
    orderCompleted ? [] : INITIAL_SHUFFLED_IDS
  );
  const [draggedId, setDraggedId] = useState<StepId | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'hint';
    message: string;
    wrongIndices?: number[];
  } | null>(() =>
    orderCompleted
      ? {
          type: 'success',
          message: 'Great job! All 4 experiment steps are in the exact right order.',
        }
      : null
  );

  const getStep = (id: StepId): SentenceStep =>
    CORRECT_SENTENCE_STEPS.find((s) => s.id === id)!;

  const placedCount = slots.filter(Boolean).length;

  const handlePlaceFromTray = (id: StepId) => {
    const firstEmpty = slots.findIndex((s) => s === null);
    if (firstEmpty === -1) return;
    const nextSlots = [...slots];
    nextSlots[firstEmpty] = id;
    setSlots(nextSlots);
    setTrayIds((prev) => prev.filter((item) => item !== id));
    setFeedback(null);
  };

  const handleRemoveFromSlot = (index: number) => {
    const id = slots[index];
    if (!id) return;
    const nextSlots = [...slots];
    nextSlots[index] = null;
    setSlots(nextSlots);
    setTrayIds((prev) => [...prev, id]);
    setFeedback(null);
  };

  const handleSwapSlots = (indexA: number, indexB: number) => {
    if (indexB < 0 || indexB > 3) return;
    const nextSlots = [...slots];
    const temp = nextSlots[indexA];
    nextSlots[indexA] = nextSlots[indexB];
    nextSlots[indexB] = temp;
    setSlots(nextSlots);
    setFeedback(null);
  };

  const handleDropOnSlot = (targetIndex: number) => {
    setDragOverSlot(null);
    if (!draggedId) return;

    const existingSlotIndex = slots.indexOf(draggedId);
    const nextSlots = [...slots];

    if (existingSlotIndex !== -1) {
      // Swap within slots
      const targetContent = nextSlots[targetIndex];
      nextSlots[targetIndex] = draggedId;
      nextSlots[existingSlotIndex] = targetContent;
      setSlots(nextSlots);
    } else {
      // Coming from tray
      const displaced = nextSlots[targetIndex];
      nextSlots[targetIndex] = draggedId;
      setSlots(nextSlots);
      setTrayIds((prev) => {
        const filtered = prev.filter((item) => item !== draggedId);
        return displaced ? [...filtered, displaced] : filtered;
      });
    }
    setDraggedId(null);
    setFeedback(null);
  };

  const handleShuffle = () => {
    const allIds: StepId[] = ['step1', 'step2', 'step3', 'step4'];
    let shuffled = [...allIds];
    do {
      shuffled = [...allIds].sort(() => Math.random() - 0.5);
    } while (shuffled.every((id, i) => id === `step${i + 1}`));

    setSlots([null, null, null, null]);
    setTrayIds(shuffled);
    setFeedback(null);
  };

  const handleCheckOrder = () => {
    if (placedCount < 4) {
      setFeedback({
        type: 'hint',
        message: 'Place all 4 sentence cards into Steps 1 to 4 before checking!',
      });
      return;
    }

    const wrongIndices: number[] = [];
    slots.forEach((id, idx) => {
      const expectedId = `step${idx + 1}` as StepId;
      if (id !== expectedId) {
        wrongIndices.push(idx);
      }
    });

    if (wrongIndices.length === 0) {
      setFeedback({
        type: 'success',
        message: 'Awesome science thinking! Every step is in the exact right order.',
      });
      onOrderVerified();
    } else {
      const firstWrongIdx = wrongIndices[0];
      const expectedStep = CORRECT_SENTENCE_STEPS[firstWrongIdx];
      setFeedback({
        type: 'hint',
        message: `Check Step ${firstWrongIdx + 1}: ${expectedStep.hint}`,
        wrongIndices,
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Science Kit Components Bar */}
      <section aria-labelledby="materials-heading" className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
          <h1 id="materials-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Gather Your Sundial Kit &amp; Order the Steps
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            4 Materials · Paper Plate · Clay · Pencil · Torch
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {EXPERIMENT_MATERIALS.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200"
            >
              <div className="w-14 h-14 shrink-0 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                <MaterialIllustration component={item.id} className="w-12 h-12" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-slate-900 text-sm sm:text-base">{item.name}</div>
                <div className="text-xs text-slate-600 leading-snug">{item.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Step Slots + Shuffled Cards (7 cols on lg) */}
        <section
          aria-labelledby="ordering-heading"
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="ordering-heading" className="font-display text-xl font-bold text-slate-900">
                Put the Experiment Steps in Order
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tap or drag each sentence card into Steps 1 to 4 from start to finish.
              </p>
            </div>
            <div className="text-sm font-medium text-slate-600 font-mono-tabular">
              {placedCount} / 4 placed
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Numbered Slots 1..4 */}
            <div className="space-y-3">
              <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Your Instruction List
              </div>

              {slots.map((slotId, index) => {
                const step = slotId ? getStep(slotId) : null;
                const isWrong = feedback?.wrongIndices?.includes(index);
                const isSuccess = feedback?.type === 'success';
                const isDragTarget = dragOverSlot === index;

                return (
                  <div
                    key={index}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(index);
                    }}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnSlot(index);
                    }}
                    className={`min-h-[76px] rounded-lg border p-3 flex items-center gap-3 transition-colors ${
                      isSuccess
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : isWrong
                          ? 'bg-amber-50 border-amber-400'
                          : isDragTarget
                            ? 'bg-sky-50 border-sky-400 border-dashed'
                            : step
                              ? 'bg-slate-50 border-slate-300'
                              : 'bg-slate-50/50 border-dashed border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center font-display font-bold text-base font-mono-tabular ${
                        isSuccess
                          ? 'bg-emerald-600 text-white'
                          : isWrong
                            ? 'bg-amber-500 text-white'
                            : step
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {index + 1}
                    </div>

                    {step ? (
                      <div
                        draggable={!orderCompleted}
                        onDragStart={() => setDraggedId(step.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverSlot(null);
                        }}
                        className="flex-1 min-w-0 flex items-center justify-between gap-2"
                      >
                        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                          {step.text}
                        </p>
                        {!orderCompleted && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleSwapSlots(index, index - 1)}
                              disabled={index === 0}
                              aria-label={`Move step ${index + 1} up`}
                              className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSwapSlots(index, index + 1)}
                              disabled={index === 3}
                              aria-label={`Move step ${index + 1} down`}
                              className="p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveFromSlot(index)}
                              aria-label={`Remove step ${index + 1}`}
                              className="p-1.5 rounded text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400 font-medium">
                        Drop or tap a step card for Step {index + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Shuffled Cards Tray */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Sentence Cards to Place
                </span>
                {!orderCompleted && (
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Shuffle Cards</span>
                  </button>
                )}
              </div>

              {trayIds.length > 0 ? (
                <div className="space-y-3">
                  {trayIds.map((id) => {
                    const step = getStep(id);
                    return (
                      <motion.button
                        key={id}
                        type="button"
                        layout
                        draggable
                        onDragStart={() => setDraggedId(id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverSlot(null);
                        }}
                        onClick={() => handlePlaceFromTray(id)}
                        className="w-full text-left p-4 rounded-lg bg-white border border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 shadow-xs transition-colors flex items-center gap-3 cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
                      >
                        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        <span className="text-sm sm:text-base font-semibold text-slate-800 leading-snug flex-1">
                          {step.text}
                        </span>
                        <span className="text-xs font-semibold text-sky-700 whitespace-nowrap shrink-0">
                          Tap to add
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center space-y-1">
                  <p className="text-sm font-semibold text-slate-700">All 4 cards placed!</p>
                  <p className="text-xs text-slate-500">
                    Use the arrows to adjust the order, then click Check My Order.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Zone: Control & Concept Deck (4 cols on lg) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Mission Check</h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Think like a scientist: first build the sundial base, next add the shadow pointer, then place it in sunlight, and finally mark shadows!
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-lg border p-4 flex items-start gap-3 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="text-sm font-medium leading-snug">{feedback.message}</p>
            </div>
          )}

          <div className="space-y-3 pt-1">
            {!orderCompleted ? (
              <button
                type="button"
                onClick={handleCheckOrder}
                className="w-full py-3 px-5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-base transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                Check My Order
              </button>
            ) : (
              <button
                type="button"
                onClick={onProceedToBuild}
                className="w-full py-3 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <span>Build the Sundial</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Experiment Goal
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Once your instructions are in order, you will assemble the paper plate, clay, and pencil, then shine a torch like the moving sun.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
