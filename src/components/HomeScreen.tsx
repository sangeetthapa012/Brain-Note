import React from 'react';
import { Settings, MoreHorizontal, Trophy, Flame } from 'lucide-react';
import { GameProgress } from '../types/game';
import { BrainMascot } from './BrainMascot';
import { t } from '../utils/i18n';
import { soundEngine } from '../utils/sound';
import { formatDailyCountdown, getDailyAvailability } from '../utils/progressManager';

interface HomeScreenProps {
  progress: GameProgress;
  isSignedIn: boolean;
  streakCount: number;
  unclaimedBadges: number;
  onOpenLevels: () => void;
  onOpenDaily: () => void;
  onOpenSettings: () => void;
  onOpenOptions: () => void;
  onOpenCurrency: () => void;
  onOpenVip: () => void;
  onOpenProgress: () => void;
  onOpenBadges: () => void;
}

const HandBulbSvg: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className}>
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

const FloppyDiskSvg: React.FC = () => (
  <svg width="50" height="50" viewBox="0 0 48 48">
    <path
      d="M 8 6 L 34 6 L 42 14 L 42 42 L 6 42 L 6 8 Z"
      fill="#1E1B18"
      stroke="#1E1B18"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <rect x="14" y="8" width="16" height="11" rx="1.5" fill="#FFFDF7" />
    <rect x="23" y="10" width="4" height="7" fill="#1E1B18" />
    <rect x="12" y="25" width="24" height="14" rx="2" fill="#FFFDF7" />
    <line x1="15" y1="29" x2="33" y2="29" stroke="#1E1B18" strokeWidth="2" />
    <line x1="15" y1="33" x2="33" y2="33" stroke="#1E1B18" strokeWidth="2" />
    <line x1="15" y1="37" x2="27" y2="37" stroke="#1E1B18" strokeWidth="2" />
  </svg>
);

const DailyCalendarSvg: React.FC<{ dayNumber: number }> = ({ dayNumber }) => (
  <svg width="52" height="52" viewBox="0 0 56 56" className="-rotate-6">
    <rect x="10" y="10" width="36" height="38" rx="4" fill="#FFFDF7" stroke="#1E1B18" strokeWidth="3" />
    <path d="M 10 14 Q 10 10 14 10 L 42 10 Q 46 10 46 14 L 46 21 L 10 21 Z" fill="#DC2626" stroke="#1E1B18" strokeWidth="2.5" />
    <text x="28" y="18" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#FFFDF7">
      DAY
    </text>
    <text
      x="28"
      y="40"
      textAnchor="middle"
      fontSize={dayNumber >= 100 ? 15 : 20}
      fontWeight="bold"
      fill="#1E1B18"
    >
      {dayNumber}
    </text>
  </svg>
);

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  isSignedIn,
  streakCount,
  unclaimedBadges,
  onOpenLevels,
  onOpenDaily,
  onOpenSettings,
  onOpenOptions,
  onOpenCurrency,
  onOpenVip,
  onOpenProgress,
  onOpenBadges,
}) => {
  const strings = t(progress.settings.language);
  const [nowMs, setNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dailyAvail = getDailyAvailability(progress.daily, isSignedIn, nowMs);
  const currentDay = dailyAvail.displayDayNumber;
  const dailyDone = !dailyAvail.isNewDayUnlocked;

  return (
    <div className="flex-1 flex flex-col justify-between px-4 py-3 overflow-y-auto no-scrollbar">
      {/* Top Header Bar: Circular yellow Settings, More, & Badges on left, pill Lightbulb counter on right */}
      <header className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Settings"
            onClick={() => {
              soundEngine.playTap();
              onOpenSettings();
            }}
            className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
          >
            <Settings className="w-5 h-5 fill-[#1E1B18] text-[#1E1B18] stroke-[2]" />
          </button>
          <button
            type="button"
            aria-label="More Options"
            onClick={() => {
              soundEngine.playTap();
              onOpenOptions();
            }}
            className="sketch-btn w-10 h-10 rounded-full bg-[#FDE047] flex items-center justify-center"
          >
            <MoreHorizontal className="w-5 h-5 text-[#1E1B18] stroke-[3]" />
          </button>
          <button
            type="button"
            aria-label="Badges & Stats"
            onClick={() => {
              soundEngine.playTap();
              onOpenBadges();
            }}
            className="relative sketch-btn w-10 h-10 rounded-full bg-[#FED7AA] flex items-center justify-center"
          >
            <Trophy className="w-5 h-5 text-[#1E1B18] stroke-[2.3]" />
            {unclaimedBadges > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#EF4444] text-white border-2 border-[#1E1B18] font-display font-bold text-[10px] flex items-center justify-center">
                {unclaimedBadges}
              </span>
            )}
          </button>
        </div>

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

      {/* Main Center Stack: Headline + Green LEVEL Pill + Save Circle & VIP Mascot */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
        {streakCount > 0 && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              onOpenBadges();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FED7AA] border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] font-display font-bold text-xs text-[#1E1B18]"
          >
            <Flame className="w-4 h-4 fill-[#FB923C] text-[#1E1B18]" />
            <span>{streakCount}-Day Streak</span>
          </button>
        )}

        <h1 className="theme-ink-heading font-display font-bold text-[28px] sm:text-[31px] leading-[1.18] tracking-wide text-center text-[#1E1B18] max-w-[330px] text-balance">
          {strings.homeHeadline}
        </h1>

        {/* Large Lime-Green Hand-Drawn Pill LEVEL Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            onOpenLevels();
          }}
          className="relative group active:translate-y-1 transition-transform"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[999px] bg-[#A3E635] border-[2.5px] border-[#1E1B18]"
          />
          <div className="relative px-12 py-3 rounded-[999px] bg-[#BEF264] group-hover:bg-[#A3E635] border-[3px] border-[#1E1B18] font-display font-bold text-3xl tracking-wide text-[#1E1B18] whitespace-nowrap">
            {strings.levelBtn} {progress.currentLevel}
          </div>
        </button>

        {/* Save Floppy Disk Button (center) + Brain Mascot with VIP Bubble (right) */}
        <div className="relative w-full flex items-center justify-center pt-4 min-h-[148px]">
          <button
            type="button"
            aria-label="Save & Progress"
            onClick={() => {
              soundEngine.playTap();
              onOpenProgress();
            }}
            className="sketch-btn w-24 h-24 mt-4 rounded-full bg-[#BEF264] hover:bg-[#A3E635] flex items-center justify-center"
          >
            <FloppyDiskSvg />
          </button>

          {/* Brain Mascot with sunglasses + VIP speech bubble on the right */}
          <button
            type="button"
            aria-label="VIP Shop"
            onClick={() => {
              soundEngine.playTap();
              onOpenVip();
            }}
            className="absolute right-1 sm:right-2 bottom-8 flex flex-col items-center cursor-pointer"
          >
            <div className="relative -mb-2 -ml-10 px-2.5 py-0.5 rounded-xl bg-[#FDE047] border-[2.5px] border-[#1E1B18] font-display font-bold text-xs tracking-wide shadow-[0_2px_0_#1E1B18]">
              {progress.shop?.isVip ? 'VIP ★' : 'VIP'}
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 right-2.5 w-2.5 h-2.5 bg-[#FDE047] border-r-[2.5px] border-b-[2.5px] border-[#1E1B18] rotate-45"
              />
            </div>
            <BrainMascot mood="cool" size={118} />
          </button>
        </div>
      </div>

      {/* Bottom Daily Level Available Row */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playTap();
          onOpenDaily();
        }}
        className="w-full flex items-center justify-center gap-3.5 pb-4 pt-1 group"
      >
        <div className="relative w-20 h-20 shrink-0 rounded-full bg-[#D8B4FE] border-[3px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] flex items-center justify-center group-active:translate-y-0.5 transition-transform">
          <DailyCalendarSvg dayNumber={currentDay} />
          {!dailyDone && (
            <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#FDE047] border-[2.5px] border-[#1E1B18] font-display font-bold text-base flex items-center justify-center animate-bounce">
              !
            </span>
          )}
        </div>
        <span className="theme-ink-heading font-display font-bold text-lg tracking-wide text-[#1E1B18] uppercase text-left leading-tight">
          {!dailyDone
            ? strings.dailyAvailable
            : dailyAvail.requiresLogin
            ? 'DAILY DONE · LOGIN FOR NEXT'
            : `NEXT DAILY IN ${formatDailyCountdown(dailyAvail.remainingMs)}`}
        </span>
      </button>
    </div>
  );
};
