import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Lightbulb, Lock, Check, Star } from 'lucide-react';
import { GameProgress } from '../types/game';
import { t } from '../utils/i18n';
import { soundEngine } from '../utils/sound';
import { MAX_LEVELS } from '../utils/progressManager';

interface LevelSelectionProps {
  progress: GameProgress;
  starsByLevel: Record<number, number>;
  onBack: () => void;
  onSelectLevel: (level: number) => void;
  onOpenCurrency: () => void;
}

const RANGES = [
  { label: '1–100', start: 1, end: 100 },
  { label: '101–200', start: 101, end: 200 },
  { label: '201–300', start: 201, end: 300 },
  { label: '301–400', start: 301, end: 400 },
  { label: '401–500', start: 401, end: 500 },
  { label: '501–600', start: 501, end: 600 },
  { label: '601–669', start: 601, end: MAX_LEVELS },
];

const PAGE_SIZE = 20;

export const LevelSelection: React.FC<LevelSelectionProps> = ({
  progress,
  starsByLevel,
  onBack,
  onSelectLevel,
  onOpenCurrency,
}) => {
  const strings = t(progress.settings.language);
  const totalStars = useMemo(
    () => Object.values(starsByLevel).reduce((sum, s) => sum + s, 0),
    [starsByLevel]
  );

  const initialRangeIdx = Math.min(
    RANGES.length - 1,
    Math.floor((progress.currentLevel - 1) / 100)
  );
  const [rangeIdx, setRangeIdx] = useState(initialRangeIdx);
  const [pageIdx, setPageIdx] = useState(
    Math.floor(((progress.currentLevel - 1) % 100) / PAGE_SIZE)
  );
  const [lockedNotice, setLockedNotice] = useState<number | null>(null);

  const activeRange = RANGES[rangeIdx];
  const totalInRange = activeRange.end - activeRange.start + 1;
  const totalPages = Math.ceil(totalInRange / PAGE_SIZE);

  const levelsOnPage = useMemo(() => {
    const start = activeRange.start + pageIdx * PAGE_SIZE;
    const end = Math.min(activeRange.end, start + PAGE_SIZE - 1);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [activeRange, pageIdx]);

  const handleRangeChange = (idx: number) => {
    soundEngine.playTap();
    setRangeIdx(idx);
    setPageIdx(0);
  };

  const handlePrevPage = () => {
    soundEngine.playTap();
    if (pageIdx > 0) {
      setPageIdx(pageIdx - 1);
    } else if (rangeIdx > 0) {
      const prevR = RANGES[rangeIdx - 1];
      const prevPages = Math.ceil((prevR.end - prevR.start + 1) / PAGE_SIZE);
      setRangeIdx(rangeIdx - 1);
      setPageIdx(prevPages - 1);
    }
  };

  const handleNextPage = () => {
    soundEngine.playTap();
    if (pageIdx < totalPages - 1) {
      setPageIdx(pageIdx + 1);
    } else if (rangeIdx < RANGES.length - 1) {
      setRangeIdx(rangeIdx + 1);
      setPageIdx(0);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-3.5 py-2.5 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          aria-label={strings.back}
          onClick={() => {
            soundEngine.playTap();
            onBack();
          }}
          className="sketch-btn w-11 h-11 rounded-xl bg-[#BAE6FD] flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
        </button>

        <div className="flex flex-col items-center leading-tight">
          <h2 className="theme-ink-heading font-display font-bold text-2xl tracking-wide text-[#1E1B18]">
            {strings.levelsHeading}
          </h2>
          {totalStars > 0 && (
            <span className="theme-ink-muted inline-flex items-center gap-0.5 font-display font-bold text-[11px] text-amber-700">
              <Star className="w-3 h-3 fill-[#FACC15] text-[#1E1B18]" />
              {totalStars} stars
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onOpenCurrency();
          }}
          className="sketch-btn h-11 px-3 rounded-xl bg-[#FEF08A] flex items-center gap-1.5"
        >
          <Lightbulb className="w-5 h-5 fill-[#F59E0B] text-[#1E1B18] stroke-[2.5]" />
          <span className="font-display font-bold text-base tabular-nums">
            {progress.lightbulbs}
          </span>
        </button>
      </header>

      {/* Horizontal Level-Range Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5 shrink-0">
        {RANGES.map((r, idx) => {
          const active = idx === rangeIdx;
          return (
            <button
              key={r.label}
              type="button"
              onClick={() => handleRangeChange(idx)}
              className={`px-3 py-1.5 rounded-xl border-[2.5px] border-[#1E1B18] font-display font-bold text-xs whitespace-nowrap shrink-0 transition-transform active:translate-y-0.5 ${
                active
                  ? 'bg-[#FB923C] text-[#1E1B18] shadow-[0_2px_0_#1E1B18]'
                  : 'bg-white text-slate-700'
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {/* Locked Toast */}
      {lockedNotice !== null && (
        <div className="mb-1.5 px-3 py-1 rounded-xl bg-amber-100 border-2 border-[#1E1B18] text-center font-hand text-sm animate-pop-in shrink-0">
          Solve Level {lockedNotice - 1} first to unlock Level {lockedNotice}!
        </div>
      )}

      {/* Level Grid */}
      <div className="flex-1 grid grid-cols-4 gap-2.5 content-start py-1 overflow-y-auto no-scrollbar">
        {levelsOnPage.map((lvl) => {
          const isUnlocked = lvl <= progress.highestUnlockedLevel;
          const isCompleted = progress.completedLevels.includes(lvl);
          const isCurrent = lvl === progress.currentLevel;
          const stars = starsByLevel[lvl] ?? (isCompleted ? 1 : 0);

          return (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                if (!isUnlocked) {
                  soundEngine.playError();
                  setLockedNotice(lvl);
                  setTimeout(() => setLockedNotice(null), 1800);
                  return;
                }
                soundEngine.playPop();
                onSelectLevel(lvl);
              }}
              className={`sketch-btn relative aspect-square rounded-2xl flex flex-col items-center justify-center transition-colors ${
                isCurrent
                  ? 'bg-[#FB923C]'
                  : isUnlocked
                  ? 'bg-white'
                  : 'bg-slate-200/90 opacity-85'
              } ${lockedNotice === lvl ? 'animate-wiggle-shake' : ''}`}
            >
              <span
                className={`font-display font-bold text-xl tabular-nums ${
                  isUnlocked ? 'text-[#1E1B18]' : 'text-slate-500'
                }`}
              >
                {lvl}
              </span>

              {!isUnlocked && (
                <Lock className="w-4 h-4 text-[#1E1B18] mt-0.5 stroke-[2.5]" />
              )}

              {isCompleted && stars > 0 && (
                <div className="flex items-center gap-0.5 mt-0.5" aria-label={`${stars} stars`}>
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3 h-3 ${
                        s <= stars
                          ? 'fill-[#FACC15] text-[#1E1B18]'
                          : 'fill-slate-200 text-slate-400'
                      }`}
                    />
                  ))}
                </div>
              )}

              {isCompleted && (
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#4ADE80] border-2 border-[#1E1B18] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-[#1E1B18] stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Previous / Next Pagination */}
      <footer className="flex items-center justify-between pt-2 pb-1 shrink-0">
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={rangeIdx === 0 && pageIdx === 0}
          className="sketch-btn h-11 px-4 rounded-xl bg-white disabled:opacity-40 flex items-center gap-1 font-display font-bold text-sm"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          Prev
        </button>

        <span className="theme-ink-muted font-display font-bold text-sm text-slate-700 tabular-nums">
          Page {pageIdx + 1} / {totalPages}
        </span>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={rangeIdx === RANGES.length - 1 && pageIdx === totalPages - 1}
          className="sketch-btn h-11 px-4 rounded-xl bg-white disabled:opacity-40 flex items-center gap-1 font-display font-bold text-sm"
        >
          Next
          <ChevronRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </footer>
    </div>
  );
};
