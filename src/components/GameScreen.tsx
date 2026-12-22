import React, { useEffect, useRef, useState } from 'react';
import { Settings, MoreHorizontal, Lightbulb, Check, X, ArrowLeft } from 'lucide-react';
import { GameProgress, PuzzleDefinition, SolveMeta } from '../types/game';
import { PuzzleRenderer } from './PuzzleRenderer';
import { BottomControlPanel } from './BottomControlPanel';
import { ConfettiBurst } from './ConfettiBurst';
import { t } from '../utils/i18n';
import { soundEngine } from '../utils/sound';
import { getDailyAvailability } from '../utils/progressManager';

interface GameScreenProps {
  progress: GameProgress;
  isSignedIn?: boolean;
  puzzle: PuzzleDefinition;
  isDaily: boolean;
  dailyDateLabel?: string;
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenOptions: () => void;
  onOpenCurrency: () => void;
  onOpenHint: () => void;
  onOpenDaily: () => void;
  onOpenVideoReward: () => void;
  onOpenSkip: () => void;
  onMistakeRecorded?: () => void;
  onPuzzleSolved: (meta: SolveMeta) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  progress,
  isSignedIn = false,
  puzzle,
  isDaily,
  dailyDateLabel,
  onBack,
  onOpenSettings,
  onOpenOptions,
  onOpenCurrency,
  onOpenHint,
  onOpenDaily,
  onOpenVideoReward,
  onOpenSkip,
  onMistakeRecorded,
  onPuzzleSolved,
}) => {
  const strings = t(progress.settings.language);
  const dailyAvailable = getDailyAvailability(progress.daily, isSignedIn).isNewDayUnlocked;

  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong'>('none');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [externalTrigger, setExternalTrigger] = useState(0);

  // Dragging state for lateral "drag_question_text" puzzle
  const [qOffset, setQOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const qDragRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const wrongTimerRef = useRef<number | null>(null);
  const attemptStartRef = useRef<number>(Date.now());
  const mistakesRef = useRef<number>(0);
  const solveDurationRef = useRef<number>(0);

  useEffect(() => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    setFeedback('none');
    setFeedbackMsg('');
    setShowConfetti(false);
    setExternalTrigger(0);
    setQOffset({ x: 0, y: 0 });
    attemptStartRef.current = Date.now();
    mistakesRef.current = 0;
    solveDurationRef.current = 0;
    return () => {
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
    };
  }, [puzzle.id]);

  const handleSolve = () => {
    if (feedback === 'correct') return;
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    solveDurationRef.current = Math.max(500, Date.now() - attemptStartRef.current);
    soundEngine.playSuccess();
    setFeedback('correct');
    setFeedbackMsg(puzzle.successResponse);
    setShowConfetti(true);
  };

  const handleMistake = (msg?: string) => {
    mistakesRef.current += 1;
    onMistakeRecorded?.();
    soundEngine.playError();
    setFeedback('wrong');
    setFeedbackMsg(msg || puzzle.failureResponse);
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
    }
    wrongTimerRef.current = window.setTimeout(() => {
      wrongTimerRef.current = null;
      setFeedback((cur) => (cur === 'wrong' ? 'none' : cur));
    }, 1500);
  };

  const handleHudBulbClick = () => {
    if (
      puzzle.interactionType === 'lateral_canvas' &&
      puzzle.config.lateralMode === 'tap_hud_bulb' &&
      feedback !== 'correct'
    ) {
      soundEngine.playPop();
      setExternalTrigger((v) => v + 1);
      return;
    }
    soundEngine.playTap();
    onOpenCurrency();
  };

  const renderInteractiveQuestion = () => {
    const isTapWord =
      puzzle.interactionType === 'lateral_canvas' &&
      puzzle.config.lateralMode === 'tap_word_in_question' &&
      puzzle.config.lateralTargetWord;

    const isDragQuestion =
      puzzle.interactionType === 'lateral_canvas' &&
      puzzle.config.lateralMode === 'drag_question_text';

    if (isTapWord) {
      const target = puzzle.config.lateralTargetWord!;
      const parts = puzzle.question.split(new RegExp(`(${target})`, 'g'));
      return (
        <h2 className="theme-ink-heading font-display font-bold text-[19px] leading-snug text-center text-[#1E1B18] px-2">
          {parts.map((part, idx) =>
            part === target ? (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setExternalTrigger((v) => v + 1);
                }}
                className="inline-block underline decoration-wavy decoration-sky-400 px-1 rounded hover:bg-yellow-200/70 cursor-pointer"
              >
                {part}
              </button>
            ) : (
              <span key={idx}>{part}</span>
            )
          )}
        </h2>
      );
    }

    if (isDragQuestion) {
      return (
        <div
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            qDragRef.current = {
              sx: e.clientX,
              sy: e.clientY,
              ox: qOffset.x,
              oy: qOffset.y,
            };
          }}
          onPointerMove={(e) => {
            if (!qDragRef.current) return;
            const nx = qDragRef.current.ox + (e.clientX - qDragRef.current.sx);
            const ny = qDragRef.current.oy + (e.clientY - qDragRef.current.sy);
            setQOffset({ x: nx, y: ny });
          }}
          onPointerUp={(e) => {
            if (!qDragRef.current) return;
            const nx = qDragRef.current.ox + (e.clientX - qDragRef.current.sx);
            const ny = qDragRef.current.oy + (e.clientY - qDragRef.current.sy);
            qDragRef.current = null;
            setQOffset({ x: nx, y: ny });
            if (Math.hypot(nx, ny) > 75 && feedback !== 'correct') {
              soundEngine.playPop();
              setExternalTrigger((v) => v + 1);
            }
          }}
          style={{
            transform: `translate(${qOffset.x}px, ${qOffset.y}px)`,
          }}
          className="cursor-grab active:cursor-grabbing touch-none select-none px-2"
        >
          <h2 className="theme-ink-heading font-display font-bold text-[19px] leading-snug text-center text-[#1E1B18]">
            {puzzle.question}
          </h2>
        </div>
      );
    }

    return (
      <h2 className="theme-ink-heading font-display font-bold text-[19px] sm:text-[21px] leading-snug text-center text-[#1E1B18] px-2 text-balance">
        {puzzle.question}
      </h2>
    );
  };

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      <ConfettiBurst active={showConfetti} />

      {/* Top Gameplay Header */}
      <header className="shrink-0 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={strings.back}
            onClick={() => {
              soundEngine.playTap();
              onBack();
            }}
            className="sketch-btn w-10 h-10 rounded-xl bg-white flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <button
            type="button"
            aria-label={strings.settings}
            onClick={() => {
              soundEngine.playTap();
              onOpenSettings();
            }}
            className="sketch-btn w-10 h-10 rounded-xl bg-[#BAE6FD] flex items-center justify-center"
          >
            <Settings className="w-5 h-5 stroke-[2.5]" />
          </button>
          <button
            type="button"
            aria-label={strings.options}
            onClick={() => {
              soundEngine.playTap();
              onOpenOptions();
            }}
            className="sketch-btn w-10 h-10 rounded-xl bg-[#FDE68A] flex items-center justify-center"
          >
            <MoreHorizontal className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <div className="px-3 py-1 rounded-xl bg-[#FB923C] border-[2.5px] border-[#1E1B18] font-display font-bold text-sm tracking-wide whitespace-nowrap">
          {isDaily ? (dailyDateLabel?.toUpperCase() || 'DAY 1') : `${strings.levelLabel} ${puzzle.level}`}
        </div>

        <button
          type="button"
          aria-label="Lightbulb Counter"
          onClick={handleHudBulbClick}
          className="sketch-btn h-10 px-2.5 rounded-xl bg-[#FEF08A] flex items-center gap-1"
        >
          <Lightbulb className="w-4 h-4 fill-[#F59E0B] text-[#1E1B18] stroke-[2.5]" />
          <span className="font-display font-bold text-sm tabular-nums">
            {progress.lightbulbs}
          </span>
        </button>
      </header>

      {/* Subtle Category & Difficulty Metadata */}
      <div className="theme-ink-muted shrink-0 flex items-center justify-center gap-2 text-xs font-display font-bold text-slate-600 pt-0.5">
        <span>{puzzle.category}</span>
        <span aria-hidden="true">·</span>
        <span>{puzzle.difficulty || 'Easy'}</span>
        {isDaily && (
          <>
            <span aria-hidden="true">·</span>
            <span>+{puzzle.rewardAmount} 💡</span>
          </>
        )}
      </div>

      {/* Question Prompt Area */}
      <div className="shrink-0 py-1 px-2 min-h-[50px] flex items-center justify-center">
        {renderInteractiveQuestion()}
      </div>

      {/* Interactive Puzzle Canvas */}
      <div className="notebook-canvas-surface relative flex-1 flex flex-col overflow-hidden mx-2 px-1 pb-1">
        <PuzzleRenderer
          puzzle={puzzle}
          langSubmitLabel={strings.submit}
          onSolve={handleSolve}
          onMistake={handleMistake}
          externalTrigger={externalTrigger}
        />

        {/* Wrong Feedback Toast */}
        {feedback === 'wrong' && (
          <div className="pointer-events-none absolute inset-x-4 top-3 flex items-center justify-center z-30 animate-pop-in">
            <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FEE2E2] border-[3px] border-[#DC2626] shadow-[0_4px_0_#991B1B]">
              <span className="w-7 h-7 rounded-full bg-[#EF4444] text-white flex items-center justify-center shrink-0">
                <X className="w-5 h-5 stroke-[3]" />
              </span>
              <span className="font-hand text-base font-bold text-[#7F1D1D]">
                {feedbackMsg}
              </span>
            </div>
          </div>
        )}

        {/* Correct Answer Celebration Overlay */}
        {feedback === 'correct' && (
          <div className="absolute inset-0 bg-[#FFFDF7]/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-4 z-30 animate-pop-in">
            <div className="w-24 h-24 rounded-full bg-[#4ADE80] border-[4px] border-[#1E1B18] shadow-[0_6px_0_#1E1B18] flex items-center justify-center">
              <Check className="w-14 h-14 text-[#1E1B18] stroke-[4]" />
            </div>
            <p className="font-display font-bold text-xl text-center text-[#1E1B18] max-w-[280px]">
              {feedbackMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onPuzzleSolved({
                  mistakes: mistakesRef.current,
                  usedHint: progress.unlockedHints.includes(puzzle.id),
                  usedReveal: progress.revealedAnswers.includes(puzzle.id),
                  durationMs: solveDurationRef.current || Date.now() - attemptStartRef.current,
                });
              }}
              className="sketch-btn px-8 py-3 rounded-2xl bg-[#4ADE80] font-display font-bold text-xl"
            >
              {strings.continueBtn}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Game Control Panel */}
      <BottomControlPanel
        language={progress.settings.language}
        dailyAvailable={dailyAvailable}
        onHint={onOpenHint}
        onDaily={onOpenDaily}
        onVideoReward={onOpenVideoReward}
        onSkip={onOpenSkip}
      />
    </div>
  );
};
