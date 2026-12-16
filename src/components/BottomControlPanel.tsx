import React from 'react';
import { Search, Calendar, Film, FastForward, Lightbulb } from 'lucide-react';
import { HINT_COST, SKIP_COST, VIDEO_REWARD_AMOUNT } from '../utils/currencyManager';
import { soundEngine } from '../utils/sound';
import { LanguageCode } from '../types/game';
import { t } from '../utils/i18n';

interface BottomControlPanelProps {
  language: LanguageCode;
  dailyAvailable: boolean;
  onHint: () => void;
  onDaily: () => void;
  onVideoReward: () => void;
  onSkip: () => void;
}

export const BottomControlPanel: React.FC<BottomControlPanelProps> = ({
  language,
  dailyAvailable,
  onHint,
  onDaily,
  onVideoReward,
  onSkip,
}) => {
  const strings = t(language);

  return (
    <div className="shrink-0 px-3 py-2 border-t-2 border-blue-200/70 bg-[#FFFDF7]/90 flex items-center justify-around gap-2">
      {/* 1. HINT (Blue circular button) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          onHint();
        }}
        className="flex flex-col items-center gap-0.5 group"
      >
        <div className="sketch-btn relative w-14 h-14 rounded-full bg-[#38BDF8] flex items-center justify-center">
          <Search className="w-6 h-6 text-[#1E1B18] stroke-[2.8]" />
          <span className="absolute -bottom-1.5 px-1.5 py-0.2 rounded-full bg-[#FEF08A] border-2 border-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-0.5">
            {HINT_COST}
            <Lightbulb className="w-2.5 h-2.5 fill-[#F59E0B]" />
          </span>
        </div>
        <span className="font-display font-bold text-[11px] mt-1">{strings.hint}</span>
      </button>

      {/* 2. DAILY CHALLENGE (Purple circular button) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          onDaily();
        }}
        className="flex flex-col items-center gap-0.5"
      >
        <div className="sketch-btn relative w-14 h-14 rounded-full bg-[#A855F7] flex items-center justify-center">
          <Calendar className="w-6 h-6 text-white stroke-[2.5]" />
          {dailyAvailable && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#EF4444] border-2 border-[#1E1B18]" />
          )}
        </div>
        <span className="font-display font-bold text-[11px] mt-1">{strings.daily}</span>
      </button>

      {/* 3. VIDEO REWARD (Purple video button) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          onVideoReward();
        }}
        className="flex flex-col items-center gap-0.5"
      >
        <div className="sketch-btn relative w-14 h-14 rounded-full bg-[#8B5CF6] flex items-center justify-center">
          <Film className="w-6 h-6 text-white stroke-[2.5]" />
          <span className="absolute -bottom-1.5 px-1.5 rounded-full bg-[#4ADE80] border-2 border-[#1E1B18] font-display font-bold text-[10px]">
            +{VIDEO_REWARD_AMOUNT}
          </span>
        </div>
        <span className="font-display font-bold text-[11px] mt-1">{strings.video}</span>
      </button>

      {/* 4. SKIP (Pink circular button) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          onSkip();
        }}
        className="flex flex-col items-center gap-0.5"
      >
        <div className="sketch-btn relative w-14 h-14 rounded-full bg-[#F472B6] flex items-center justify-center">
          <FastForward className="w-6 h-6 text-[#1E1B18] fill-[#1E1B18]" />
          <span className="absolute -bottom-1.5 px-1.5 rounded-full bg-[#FEF08A] border-2 border-[#1E1B18] font-display font-bold text-[10px] flex items-center gap-0.5">
            {SKIP_COST}
            <Lightbulb className="w-2.5 h-2.5 fill-[#F59E0B]" />
          </span>
        </div>
        <span className="font-display font-bold text-[11px] mt-1">{strings.skip}</span>
      </button>
    </div>
  );
};
