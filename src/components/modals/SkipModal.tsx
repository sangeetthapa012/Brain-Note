import React from 'react';
import { FastForward, Lightbulb } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { SKIP_COST } from '../../utils/currencyManager';
import { soundEngine } from '../../utils/sound';

interface SkipModalProps {
  level: number;
  lightbulbs: number;
  onConfirmSkip: () => void;
  onOpenVideoReward: () => void;
  onClose: () => void;
}

export const SkipModal: React.FC<SkipModalProps> = ({
  level,
  lightbulbs,
  onConfirmSkip,
  onOpenVideoReward,
  onClose,
}) => {
  const canAfford = lightbulbs >= SKIP_COST;

  return (
    <ModalShell title="SKIP LEVEL" accentColor="#FBCFE8" onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-3">
        <div className="w-16 h-16 rounded-full bg-[#F472B6] border-[3px] border-[#1E1B18] flex items-center justify-center">
          <FastForward className="w-8 h-8 fill-[#1E1B18]" />
        </div>
        <p className="font-hand text-xl leading-snug">
          Skip Level {level} and unlock the next puzzle?
        </p>

        {canAfford ? (
          <div className="w-full flex gap-2.5 mt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onClose();
              }}
              className="sketch-btn flex-1 py-3 rounded-2xl bg-white font-display font-bold text-base"
            >
              Keep Trying
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onConfirmSkip();
              }}
              className="sketch-btn flex-1 py-3 rounded-2xl bg-[#F472B6] font-display font-bold text-base flex items-center justify-center gap-1"
            >
              <span>Skip (-{SKIP_COST}</span>
              <Lightbulb className="w-4 h-4 fill-[#F59E0B]" />
              <span>)</span>
            </button>
          </div>
        ) : (
          <div className="w-full flex flex-col gap-2">
            <p className="font-hand text-base text-red-700">
              You need {SKIP_COST} 💡 to skip (currently {lightbulbs} 💡).
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVideoReward();
              }}
              className="sketch-btn w-full py-3 rounded-2xl bg-[#DDD6FE] font-display font-bold text-base"
            >
              Earn +15 💡 Video Bonus
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
