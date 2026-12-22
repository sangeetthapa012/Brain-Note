import React, { useEffect, useRef, useState } from 'react';
import { Check, Flame, Home, Star, Trophy } from 'lucide-react';
import { GameProgress, PuzzleDefinition } from '../types/game';
import { ConfettiBurst } from './ConfettiBurst';
import { t } from '../utils/i18n';
import { soundEngine } from '../utils/sound';
import { SHARE_REWARD_AMOUNT } from '../utils/currencyManager';
import { formatDuration } from '../utils/retentionManager';

interface RewardScreenProps {
  progress: GameProgress;
  puzzle: PuzzleDefinition;
  earnedAmount: number;
  earnedStars: 1 | 2 | 3;
  firstTryBonus: number;
  streakBonus: number;
  streakCount: number;
  solveDurationMs: number;
  isDaily: boolean;
  adClaimed: boolean;
  adModalOpen: boolean;
  onNextLevel: () => void;
  onHome: () => void;
  onOpenCurrency: () => void;
  onOpenNoAds: () => void;
  onVideoReward: (bonusAmount: number) => void;
  onShareReward: () => void;
}

const BONUS_SEGMENTS = [
  { amount: 15, bg: '#EF4444' },
  { amount: 20, bg: '#FB923C' },
  { amount: 25, bg: '#FACC15' },
  { amount: 40, bg: '#4ADE80' },
  { amount: 25, bg: '#FACC15' },
  { amount: 20, bg: '#FB923C' },
  { amount: 15, bg: '#EF4444' },
];

const HandBulbSvg: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path
      d="M 22 42 C 13 35, 11 22, 18 14 C 25 6, 39 6, 46 14 C 53 22, 51 35, 42 42 L 40 48 L 24 48 Z"
      fill="#FDE047"
      stroke="#1E1B18"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    <rect x="25" y="48" width="14" height="9" rx="3" fill="#CBD5E1" stroke="#1E1B18" strokeWidth="3" />
    <path d="M 27 28 Q 32 20 37 28" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const VideoBadgeSvg: React.FC = () => (
  <svg width="40" height="36" viewBox="0 0 44 40" className="-rotate-12 drop-shadow-sm" aria-hidden="true">
    <rect x="4" y="10" width="34" height="24" rx="4" fill="#FDE047" stroke="#1E1B18" strokeWidth="2.8" />
    <path d="M 4 16 L 38 16" stroke="#1E1B18" strokeWidth="2.5" />
    <path d="M 6 10 L 38 4 L 39 11 L 7 16 Z" fill="#A855F7" stroke="#1E1B18" strokeWidth="2.5" strokeLinejoin="round" />
    <polygon points="17,20 17,30 27,25" fill="#EF4444" stroke="#1E1B18" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const ClappingHandsSvg: React.FC = () => (
  <svg viewBox="0 0 380 128" className="w-full max-w-[360px] h-auto select-none" aria-hidden="true">
    {/* Motion burst lines around hands */}
    <g stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round">
      <line x1="62" y1="22" x2="54" y2="10" />
      <line x1="78" y1="16" x2="77" y2="5" />
      <line x1="94" y1="24" x2="102" y2="14" />

      <line x1="176" y1="18" x2="168" y2="6" />
      <line x1="192" y1="12" x2="192" y2="2" />
      <line x1="208" y1="18" x2="216" y2="6" />

      <line x1="286" y1="22" x2="278" y2="12" />
      <line x1="302" y1="16" x2="303" y2="5" />
      <line x1="318" y1="24" x2="326" y2="14" />
    </g>

    {/* Left Clapping Pair (Plain White Sleeves) */}
    <g stroke="#1E1B18" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      {/* Back hand */}
      <path d="M 70 84 L 54 44 C 52 38 59 35 62 41 L 72 62 L 73 32 C 73 26 81 26 81 32 L 82 60 L 90 36 C 92 30 99 33 97 39 L 88 76 Z" fill="#FFFDF7" />
      {/* Front hand */}
      <path d="M 78 86 L 94 50 C 97 44 103 48 100 54 L 89 76 L 106 56 C 110 51 116 56 111 61 L 92 88 Z" fill="#F8FAFC" />
      {/* Plain Sleeves */}
      <path d="M 46 128 L 56 84 L 78 84 L 68 128 Z" fill="#FFFDF7" />
      <path d="M 72 128 L 80 86 L 100 88 L 93 128 Z" fill="#FFFDF7" />
    </g>

    {/* Center Clapping Pair (Polka-Dot Sleeves) */}
    <g stroke="#1E1B18" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M 184 82 L 166 42 C 163 36 171 33 174 39 L 185 60 L 185 29 C 185 23 193 23 193 29 L 194 58 L 203 33 C 205 27 212 30 210 36 L 200 76 Z" fill="#FFFDF7" />
      <path d="M 192 84 L 208 46 C 211 40 217 44 214 50 L 203 74 L 220 53 C 224 48 230 53 225 58 L 206 86 Z" fill="#F8FAFC" />
      {/* Polka-dot sleeves */}
      <path d="M 158 128 L 168 82 L 192 82 L 182 128 Z" fill="#FFFDF7" />
      <path d="M 188 128 L 195 84 L 216 86 L 210 128 Z" fill="#FFFDF7" />
      <g fill="#1E1B18" stroke="none">
        <circle cx="172" cy="96" r="2.2" />
        <circle cx="182" cy="102" r="2.2" />
        <circle cx="169" cy="112" r="2.2" />
        <circle cx="179" cy="119" r="2.2" />
        <circle cx="201" cy="96" r="2.2" />
        <circle cx="208" cy="106" r="2.2" />
        <circle cx="197" cy="114" r="2.2" />
        <circle cx="204" cy="122" r="2.2" />
      </g>
    </g>

    {/* Right Clapping Pair (Striped Sleeves) */}
    <g stroke="#1E1B18" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M 294 84 L 278 46 C 275 40 282 37 285 43 L 296 63 L 296 34 C 296 28 304 28 304 34 L 305 61 L 313 37 C 315 31 322 34 320 40 L 311 78 Z" fill="#FFFDF7" />
      <path d="M 302 86 L 318 49 C 321 43 327 47 324 53 L 313 76 L 330 56 C 334 51 340 56 335 61 L 316 88 Z" fill="#F8FAFC" />
      {/* Striped Sleeves */}
      <path d="M 272 128 L 281 84 L 304 84 L 294 128 Z" fill="#FFFDF7" />
      <path d="M 298 128 L 305 86 L 326 88 L 320 128 Z" fill="#FFFDF7" />
      <line x1="278" y1="96" x2="300" y2="96" strokeWidth="2" />
      <line x1="275" y1="108" x2="297" y2="108" strokeWidth="2" />
      <line x1="273" y1="120" x2="295" y2="120" strokeWidth="2" />
      <line x1="303" y1="98" x2="324" y2="98" strokeWidth="2" />
      <line x1="301" y1="110" x2="322" y2="110" strokeWidth="2" />
      <line x1="299" y1="121" x2="320" y2="121" strokeWidth="2" />
    </g>
  </svg>
);

export const RewardScreen: React.FC<RewardScreenProps> = ({
  progress,
  puzzle,
  earnedAmount,
  earnedStars,
  firstTryBonus,
  streakBonus,
  streakCount,
  solveDurationMs,
  isDaily,
  adClaimed,
  adModalOpen,
  onNextLevel,
  onHome,
  onOpenCurrency,
  onOpenNoAds,
  onVideoReward,
  onShareReward,
}) => {
  const strings = t(progress.settings.language);
  const [sharedClaimed, setSharedClaimed] = useState(false);
  const [meterPos, setMeterPos] = useState(0.5); // 0..1 across the 7 segments
  const [lockedAmount, setLockedAmount] = useState<number | null>(null);
  const meterPosRef = useRef(0.5);

  useEffect(() => {
    if (!adModalOpen && !adClaimed) {
      setLockedAmount(null);
    }
  }, [adModalOpen, adClaimed]);

  useEffect(() => {
    if (adClaimed || lockedAmount !== null) return;
    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      const sweep = 0.5 - 0.5 * Math.cos(elapsed * 2.5);
      meterPosRef.current = sweep;
      setMeterPos(sweep);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [adClaimed, lockedAmount]);

  const activeSegmentIdx = Math.min(
    BONUS_SEGMENTS.length - 1,
    Math.max(0, Math.floor(meterPos * BONUS_SEGMENTS.length))
  );
  const activeBonus = BONUS_SEGMENTS[activeSegmentIdx].amount;
  const displayedAdBonus = lockedAmount ?? activeBonus;

  const handleWatchAdClick = () => {
    if (adClaimed) return;
    soundEngine.playTap();
    const capturedIdx = Math.min(
      BONUS_SEGMENTS.length - 1,
      Math.max(0, Math.floor(meterPosRef.current * BONUS_SEGMENTS.length))
    );
    const chosenAmount = BONUS_SEGMENTS[capturedIdx].amount;
    setLockedAmount(chosenAmount);
    onVideoReward(chosenAmount);
  };

  const handleShare = async () => {
    const shareText = isDaily
      ? `I just solved a BrainNote Daily Challenge! Join me in BrainNote: Sketchbook Quiz!`
      : `I just beat Level ${puzzle.level} in BrainNote: Sketchbook Quiz! Can you beat it?`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'BrainNote: Sketchbook Quiz',
          text: shareText,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      }
    } catch {
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
        }
      } catch {
        // Ignore clipboard errors
      }
    }

    if (!sharedClaimed) {
      soundEngine.playCoin();
      setSharedClaimed(true);
      onShareReward();
    } else {
      soundEngine.playTap();
    }
  };

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden animate-pop-in">
      <ConfettiBurst active />

      {/* Top Header: Home (left), LEVEL X (center), Lightbulb Counter (right) */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-2.5 pb-1 shrink-0">
        <button
          type="button"
          aria-label="Home"
          onClick={() => {
            soundEngine.playTap();
            onHome();
          }}
          className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
        >
          <Home className="w-5 h-5 stroke-[2.3]" />
        </button>

        <h2 className="theme-ink-heading font-display font-bold text-[26px] tracking-wide text-[#1E1B18]">
          {isDaily ? 'DAILY CLEARED' : `${strings.levelLabel} ${puzzle.level}`}
        </h2>

        <button
          type="button"
          aria-label="Lightbulb Balance"
          onClick={() => {
            soundEngine.playTap();
            onOpenCurrency();
          }}
          className="relative h-9 pl-4 pr-8 rounded-full bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] flex items-center justify-center active:translate-y-0.5 transition-transform"
        >
          <span className="font-display font-bold text-lg tabular-nums text-[#1E1B18]">
            {progress.lightbulbs}
          </span>
          <span className="absolute -right-2.5 -top-1">
            <HandBulbSvg className="w-9 h-9" />
          </span>
        </button>
      </header>

      {/* Center Content: Stars + Response + Bonuses + Oscillating Bonus Meter */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 text-center gap-3.5">
        {/* Earned Star Rating + Solve Time */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-9 h-9 transition-transform ${
                  s <= earnedStars
                    ? 'fill-[#FACC15] text-[#1E1B18] scale-105'
                    : 'fill-slate-200 text-slate-400 scale-90'
                } stroke-[2.2]`}
              />
            ))}
          </div>
          {solveDurationMs > 0 && (
            <span className="theme-ink-muted font-display font-bold text-xs text-slate-600 tabular-nums">
              Solved in {formatDuration(solveDurationMs)}
            </span>
          )}
        </div>

        <p className="theme-ink-heading font-hand text-[22px] leading-snug tracking-wide text-[#1E1B18] uppercase max-w-[330px]">
          {puzzle.successResponse}
        </p>

        {/* Compact Bonus Pills */}
        {(earnedAmount > 0 || firstTryBonus > 0 || streakBonus > 0) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {earnedAmount > 0 && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-[#FEF08A] border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] font-display font-bold text-xs">
                <Trophy className="w-4 h-4 text-amber-600" />
                <span>{isDaily ? `Daily +${earnedAmount}` : `Milestone +${earnedAmount}`} 💡</span>
              </div>
            )}
            {firstTryBonus > 0 && (
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-2xl bg-[#DCFCE7] border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] font-display font-bold text-xs">
                <Star className="w-3.5 h-3.5 fill-[#FACC15] text-[#1E1B18]" />
                <span>1st Try +{firstTryBonus} 💡</span>
              </div>
            )}
            {streakBonus > 0 && (
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-2xl bg-[#FED7AA] border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] font-display font-bold text-xs">
                <Flame className="w-3.5 h-3.5 fill-[#FB923C] text-[#1E1B18]" />
                <span>{streakCount}d Streak +{streakBonus} 💡</span>
              </div>
            )}
          </div>
        )}

        {/* Oscillating 7-Segment Lightbulb Ad Multiplier Bar */}
        <div className="w-full max-w-[330px] pt-4">
          <div className="relative w-full">
            {/* Moving Triangle Pointer */}
            <div
              className="absolute -top-4 -translate-x-1/2 pointer-events-none"
              style={{ left: `${4 + meterPos * 92}%` }}
            >
              <svg width="18" height="14" viewBox="0 0 18 14">
                <polygon
                  points="9,13 1,2 17,2"
                  fill="#94A3B8"
                  stroke="#1E1B18"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* 7 Color Segments */}
            <div className="w-full h-8 rounded-full border-[3px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] overflow-hidden flex bg-white">
              {BONUS_SEGMENTS.map((seg, idx) => (
                <div
                  key={idx}
                  className="flex-1 flex items-center justify-center font-display font-bold text-sm text-[#1E1B18] border-r-2 last:border-r-0 border-[#1E1B18]/40"
                  style={{ backgroundColor: seg.bg }}
                >
                  {seg.amount}
                </div>
              ))}
            </div>
          </div>

          {/* Primary Action Row: Watch Ad (+15..+40 Lightbulb) & Orange Next Arrow */}
          <div className="mt-4 flex items-center justify-center gap-3.5">
            <button
              type="button"
              disabled={adClaimed}
              onClick={handleWatchAdClick}
              className={`relative sketch-btn flex-1 h-14 rounded-full flex items-center justify-center gap-2 px-4 ${
                adClaimed ? 'bg-[#FEF08A]' : 'bg-[#BEF264] hover:bg-[#A3E635]'
              }`}
            >
              <span className="absolute -left-2 -top-3.5 pointer-events-none">
                <VideoBadgeSvg />
              </span>
              <span className="font-display font-bold text-[24px] tabular-nums text-[#1E1B18]">
                {adClaimed ? `CLAIMED +${displayedAdBonus}` : `+${displayedAdBonus}`}
              </span>
              <HandBulbSvg className="w-8 h-8" />
            </button>

            <button
              type="button"
              aria-label={strings.nextLevel}
              onClick={() => {
                soundEngine.playPop();
                onNextLevel();
              }}
              className="sketch-btn w-28 h-14 rounded-full bg-[#FB923C] hover:bg-[#F97316] flex items-center justify-center shrink-0"
            >
              <svg width="42" height="28" viewBox="0 0 42 28" aria-hidden="true">
                <path
                  d="M 4 10 L 24 10 L 24 4 L 38 14 L 24 24 L 24 18 L 4 18 Z"
                  fill="#1E1B18"
                  stroke="#1E1B18"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Secondary Row: Purple SHARE Pill (+25 badge) + No-Ads Circle */}
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="relative sketch-btn h-13 px-9 rounded-full bg-[#E9D5FF] hover:bg-[#D8B4FE] flex items-center justify-center gap-2"
            >
              <span className="absolute -left-2 -top-3 px-2 py-0.5 rounded-full bg-white border-[2px] border-[#1E1B18] flex items-center gap-0.5 font-display font-bold text-xs shadow-[0_1.5px_0_#1E1B18]">
                <HandBulbSvg className="w-4 h-4" />
                <span>+{SHARE_REWARD_AMOUNT}</span>
              </span>
              {sharedClaimed ? (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span className="font-display font-bold text-xl">+{SHARE_REWARD_AMOUNT} 💡</span>
                </>
              ) : (
                <span className="font-display font-bold text-2xl tracking-wide text-[#1E1B18]">
                  {strings.share}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Remove Ads"
              onClick={() => {
                soundEngine.playTap();
                onOpenNoAds();
              }}
              className="relative w-12 h-12 rounded-full bg-white border-[2.5px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] flex items-center justify-center active:translate-y-0.5 transition-transform"
            >
              <span className="font-display font-bold text-xs tracking-tight text-[#1E1B18]">
                ADS
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0.5 rounded-full border-[3px] border-[#EF4444] pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute w-9 h-[3px] bg-[#EF4444] -rotate-45 pointer-events-none"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Clapping Hands */}
      <div className="relative z-10 shrink-0 flex items-end justify-center px-3 pt-1 pointer-events-none animate-pulse-gentle">
        <ClappingHandsSvg />
      </div>
    </div>
  );
};
