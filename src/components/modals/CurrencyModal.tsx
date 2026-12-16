import React, { useState } from 'react';
import { Lightbulb, Film, Calendar, Star, Share2, Check } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { GameProgress } from '../../types/game';
import { soundEngine } from '../../utils/sound';
import {
  DAILY_REWARD_AMOUNT,
  SHARE_REWARD_AMOUNT,
  VIDEO_REWARD_AMOUNT,
} from '../../utils/currencyManager';

interface CurrencyModalProps {
  progress: GameProgress;
  onOpenVideoReward: () => void;
  onShareApp: () => void;
  onOpenDaily: () => void;
  onOpenRate: () => void;
  onClose: () => void;
}

export const CurrencyModal: React.FC<CurrencyModalProps> = ({
  progress,
  onOpenVideoReward,
  onShareApp,
  onOpenDaily,
  onOpenRate,
  onClose,
}) => {
  const [sharedNow, setSharedNow] = useState(false);

  const handleShareClick = async () => {
    const shareText = `Try BrainNote: Sketchbook Quiz! Fun brain-teasing puzzles! ${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'BrainNote: Sketchbook Quiz',
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
    } catch {
      // Ignore user cancel
    }
    if (!sharedNow) {
      soundEngine.playCoin();
      setSharedNow(true);
      onShareApp();
    }
  };
  return (
    <ModalShell title="LIGHTBULBS & REWARDS" accentColor="#FEF08A" onClose={onClose}>
      <div className="flex flex-col gap-3.5">
        {/* Current Balance */}
        <div className="p-4 rounded-2xl bg-[#FEF9C3] border-[3px] border-[#1E1B18] flex items-center justify-between">
          <div>
            <div className="font-hand text-sm text-slate-700">Current Balance</div>
            <div className="font-display font-bold text-3xl tabular-nums">
              {progress.lightbulbs} 💡
            </div>
          </div>
          <Lightbulb className="w-12 h-12 fill-[#F59E0B] text-[#1E1B18] stroke-[2.5]" />
        </div>

        {/* Earn More Ways */}
        <div className="flex flex-col gap-2">
          <div className="font-display font-bold text-xs uppercase tracking-wider text-slate-600">
            Earn Free Lightbulbs
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onClose();
              onOpenVideoReward();
            }}
            className="sketch-btn w-full px-3 py-2.5 rounded-xl bg-[#DDD6FE] flex items-center justify-between font-display font-bold text-sm"
          >
            <span className="flex items-center gap-2">
              <Film className="w-4 h-4" />
              Watch Ad
            </span>
            <span className="px-2 py-0.5 rounded bg-[#4ADE80] border-2 border-[#1E1B18]">
              +{VIDEO_REWARD_AMOUNT} 💡
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleShareClick()}
            className="sketch-btn w-full px-3 py-2.5 rounded-xl bg-[#BAE6FD] flex items-center justify-between font-display font-bold text-sm"
          >
            <span className="flex items-center gap-2">
              {sharedNow ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {sharedNow ? 'Shared! Bonus Added' : 'Share App'}
            </span>
            <span className="px-2 py-0.5 rounded bg-[#4ADE80] border-2 border-[#1E1B18]">
              +{SHARE_REWARD_AMOUNT} 💡
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onClose();
              onOpenDaily();
            }}
            className="sketch-btn w-full px-3 py-2.5 rounded-xl bg-[#E9D5FF] flex items-center justify-between font-display font-bold text-sm"
          >
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Solve Daily Challenge
            </span>
            <span className="px-2 py-0.5 rounded bg-[#FEF08A] border-2 border-[#1E1B18]">
              +{DAILY_REWARD_AMOUNT} 💡
            </span>
          </button>

          {progress.rating.submittedAt === null && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onClose();
                onOpenRate();
              }}
              className="sketch-btn w-full px-3 py-2.5 rounded-xl bg-[#BAE6FD] flex items-center justify-between font-display font-bold text-sm"
            >
              <span className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-[#FACC15]" />
                Rate the Game
              </span>
              <span className="px-2 py-0.5 rounded bg-[#4ADE80] border-2 border-[#1E1B18]">
                +15 💡
              </span>
            </button>
          )}
        </div>

        {/* Transaction History */}
        <div>
          <div className="font-display font-bold text-xs uppercase tracking-wider text-slate-600 mb-1.5">
            Recent Activity
          </div>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto no-scrollbar">
            {progress.transactions.slice(0, 12).map((tx) => (
              <div
                key={tx.id}
                className="px-3 py-1.5 rounded-xl bg-white border-2 border-[#1E1B18] flex items-center justify-between text-sm"
              >
                <span className="font-hand truncate pr-2">{tx.label}</span>
                <span
                  className={`font-display font-bold tabular-nums shrink-0 ${
                    tx.amount >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} 💡
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};
