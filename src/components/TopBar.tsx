import React from 'react';
import { Lock, RotateCcw } from 'lucide-react';
import { ExperimentStage } from '../types/experiment';

interface TopBarProps {
  currentStage: ExperimentStage;
  orderCompleted: boolean;
  buildCompleted: boolean;
  onSelectStage: (stage: ExperimentStage) => void;
  onReset: () => void;
  navNotice: string | null;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentStage,
  orderCompleted,
  buildCompleted,
  onSelectStage,
  onReset,
  navNotice,
}) => {
  const navItems: { id: ExperimentStage; label: string; unlocked: boolean }[] = [
    { id: 'order', label: '1. Order Steps', unlocked: true },
    { id: 'build', label: '2. Build Sundial', unlocked: orderCompleted },
    { id: 'shadow', label: '3. Shadow Lab', unlocked: buildCompleted },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectStage('order')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          Sundial Science Lab
        </button>

        {/* Zone 2: Concise single-line stage links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Experiment stages">
          {navItems.map((item) => {
            const isActive = currentStage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStage(item.id)}
                className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded ${
                  isActive
                    ? 'text-sky-700'
                    : item.unlocked
                      ? 'text-slate-600 hover:text-slate-900'
                      : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {!item.unlocked && <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />}
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-600 rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Reset action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Lab</span>
          </button>
        </div>
      </div>

      {/* Mobile compact stage links */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = currentStage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectStage(item.id)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer ${
                isActive
                  ? 'bg-sky-50 text-sky-700'
                  : item.unlocked
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              {!item.unlocked && <Lock className="w-3 h-3" aria-hidden="true" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {navNotice && (
        <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 text-center text-sm font-medium text-amber-900">
          {navNotice}
        </div>
      )}
    </header>
  );
};
