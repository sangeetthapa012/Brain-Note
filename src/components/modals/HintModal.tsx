import React from 'react';
import { Lightbulb, Search, Sparkles } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { PuzzleDefinition } from '../../types/game';
import { HINT_COST, REVEAL_COST } from '../../utils/currencyManager';
import { soundEngine } from '../../utils/sound';

interface HintModalProps {
  puzzle: PuzzleDefinition;
  lightbulbs: number;
  hintUnlocked: boolean;
  answerRevealed: boolean;
  onUnlockHint: () => void;
  onRevealAnswer: () => void;
  onOpenVideoReward: () => void;
  onClose: () => void;
}

export const HintModal: React.FC<HintModalProps> = ({
  puzzle,
  lightbulbs,
  hintUnlocked,
  answerRevealed,
  onUnlockHint,
  onRevealAnswer,
  onOpenVideoReward,
  onClose,
}) => {
  return (
    <ModalShell title="HINT" accentColor="#BAE6FD" onClose={onClose}>
      {!hintUnlocked ? (
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-full bg-[#38BDF8] border-[3px] border-[#1E1B18] flex items-center justify-center">
            <Search className="w-8 h-8 stroke-[2.8]" />
          </div>
          <p className="font-hand text-xl leading-snug">
            Need a helpful nudge for this brain teaser?
          </p>
          {lightbulbs >= HINT_COST ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playCoin();
                onUnlockHint();
              }}
              className="sketch-btn w-full py-3 rounded-2xl bg-[#FEF08A] font-display font-bold text-lg flex items-center justify-center gap-2"
            >
              <span>Unlock Hint (-{HINT_COST}</span>
              <Lightbulb className="w-5 h-5 fill-[#F59E0B]" />
              <span>)</span>
            </button>
          ) : (
            <div className="w-full flex flex-col gap-2">
              <p className="font-hand text-base text-red-700">
                Not enough lightbulbs! You have {lightbulbs} 💡.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenVideoReward();
                }}
                className="sketch-btn w-full py-3 rounded-2xl bg-[#DDD6FE] font-display font-bold text-base"
              >
                Watch Quick Video (+15 💡)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="p-3.5 rounded-2xl bg-[#E0F2FE] border-[2.5px] border-[#1E1B18]">
            <div className="font-display font-bold text-xs uppercase tracking-wider text-sky-900 mb-1">
              Clue
            </div>
            <p className="font-hand text-xl leading-snug text-[#1E1B18]">
              {puzzle.hint}
            </p>
          </div>

          {!answerRevealed ? (
            <div className="pt-2 border-t-2 border-dashed border-slate-300 flex flex-col gap-2 text-center">
              <p className="font-hand text-base text-slate-700">
                Still stuck? Confirm below to reveal the full solution:
              </p>
              <button
                type="button"
                disabled={lightbulbs < REVEAL_COST}
                onClick={() => {
                  soundEngine.playCoin();
                  onRevealAnswer();
                }}
                className="sketch-btn w-full py-2.5 rounded-xl bg-[#FDE68A] disabled:opacity-50 font-display font-bold text-sm flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Reveal Solution (-{REVEAL_COST} 💡)</span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#DCFCE7] border-[2.5px] border-[#1E1B18]">
              <div className="font-display font-bold text-xs uppercase tracking-wider text-emerald-900 mb-1">
                Full Solution
              </div>
              <p className="font-hand text-lg leading-snug text-[#1E1B18]">
                {puzzle.answerExplanation}
              </p>
            </div>
          )}
        </div>
      )}
    </ModalShell>
  );
};
