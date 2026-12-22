import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Lightbulb,
  Lock,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { GameProgress } from '../types/game';
import { soundEngine } from '../utils/sound';
import {
  formatDailyCountdown,
  getDailyAvailability,
  getDailyDayKey,
} from '../utils/progressManager';
import { getStreakBonusAmount } from '../utils/retentionManager';
import { t } from '../utils/i18n';
import { DAILY_REWARD_AMOUNT } from '../utils/currencyManager';

interface DailyLevelsProps {
  progress: GameProgress;
  isSignedIn: boolean;
  streakCount: number;
  bestStreak: number;
  onBack: () => void;
  onStartDaily: (dayKey: string) => void;
  onRequireLogin: () => void;
  onOpenCurrency: () => void;
}

const DAYS_PER_PAGE = 7;

export const DailyLevels: React.FC<DailyLevelsProps> = ({
  progress,
  isSignedIn,
  streakCount,
  bestStreak,
  onBack,
  onStartDaily,
  onRequireLogin,
  onOpenCurrency,
}) => {
  const strings = t(progress.settings.language);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const avail = getDailyAvailability(progress.daily, isSignedIn, nowMs);
  const nextDayKey = getDailyDayKey(avail.nextDayNumber);
  const [page, setPage] = useState(() =>
    Math.floor((Math.max(1, avail.displayDayNumber) - 1) / DAYS_PER_PAGE)
  );

  const startDay = page * DAYS_PER_PAGE + 1;
  const days = Array.from({ length: DAYS_PER_PAGE }, (_, i) => {
    const dayNumber = startDay + i;
    const dayKey = getDailyDayKey(dayNumber);
    const isCompleted = progress.daily.completedDates.includes(dayKey);
    const isUnlockedNext = dayNumber === avail.nextDayNumber && avail.isNewDayUnlocked;
    const isCoolingNext = dayNumber === avail.nextDayNumber && !avail.isNewDayUnlocked;
    const isLocked = !isCompleted && !isUnlockedNext;
    return { dayNumber, dayKey, isUnlockedNext, isCoolingNext, isLocked, isCompleted };
  });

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

        <h2 className="theme-ink-heading font-display font-bold text-xl tracking-wide text-[#1E1B18]">
          {strings.dailyHeading}
        </h2>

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

      {/* Streak & Escalating Bonus Strip */}
      <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#FED7AA] border-[2.5px] border-[#1E1B18] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 font-display font-bold text-xs text-[#1E1B18]">
          <Flame className="w-4 h-4 fill-[#FB923C] text-[#1E1B18]" />
          <span>{streakCount} Day Streak</span>
          <span className="text-slate-600 font-hand">· Best {bestStreak}</span>
        </div>
        <span className="font-display font-bold text-xs text-amber-900">
          Next: +{getStreakBonusAmount(streakCount + 1)} 💡
        </span>
      </div>

      {/* Featured Daily Banner */}
      <div
        className={`mt-3 p-3.5 rounded-2xl border-[3px] border-[#1E1B18] shadow-[0_4px_0_#1E1B18] shrink-0 ${
          avail.isNewDayUnlocked ? 'bg-[#E9D5FF]' : 'bg-[#F1F5F9]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-11 h-11 shrink-0 rounded-xl border-[2.5px] border-[#1E1B18] flex items-center justify-center ${
                avail.isNewDayUnlocked ? 'bg-[#A855F7]' : 'bg-slate-400'
              }`}
            >
              {avail.isNewDayUnlocked ? (
                <Calendar className="w-6 h-6 text-white" />
              ) : (
                <Clock className="w-6 h-6 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base leading-tight">
                {avail.isNewDayUnlocked
                  ? `Day ${avail.nextDayNumber}`
                  : `Day ${avail.nextDayNumber} Locked`}
              </div>
              <div className="font-hand text-sm text-slate-800 leading-snug">
                {avail.isNewDayUnlocked
                  ? `Solve Day ${avail.nextDayNumber}’s teaser for +${DAILY_REWARD_AMOUNT} Lightbulbs!`
                  : avail.requiresLogin
                  ? 'Log in with Google — next daily level unlocks 24 hrs after login.'
                  : `Next daily level unlocks in ${formatDailyCountdown(avail.remainingMs)}`}
              </div>
            </div>
          </div>

          {avail.isNewDayUnlocked ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onStartDaily(nextDayKey);
              }}
              className="sketch-btn px-4 py-2 rounded-xl bg-[#4ADE80] font-display font-bold text-sm shrink-0"
            >
              PLAY
            </button>
          ) : avail.requiresLogin ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onRequireLogin();
              }}
              className="sketch-btn px-3 py-2 rounded-xl bg-[#FDBA74] font-display font-bold text-xs shrink-0 flex items-center gap-1"
            >
              <LogIn className="w-4 h-4" />
              <span>LOGIN</span>
            </button>
          ) : (
            <div className="px-3 py-2 rounded-xl bg-white border-[2.5px] border-[#1E1B18] font-display font-bold text-xs tabular-nums shrink-0 flex items-center gap-1 text-slate-700">
              <Lock className="w-3.5 h-3.5" />
              <span>24H</span>
            </div>
          )}
        </div>
      </div>

      {/* Day 1, Day 2, Day 3... challenge list */}
      <div className="flex-1 flex flex-col gap-2.5 py-3 overflow-y-auto no-scrollbar">
        {days.map((d) => {
          return (
            <button
              key={d.dayKey}
              type="button"
              disabled={d.isLocked}
              onClick={() => {
                if (d.isLocked) return;
                soundEngine.playPop();
                onStartDaily(d.dayKey);
              }}
              className={`sketch-btn w-full px-3.5 py-3 rounded-2xl flex items-center justify-between gap-2 ${
                d.isLocked
                  ? 'bg-slate-200 opacity-80 cursor-not-allowed'
                  : d.isUnlockedNext
                  ? 'bg-[#FED7AA]'
                  : 'bg-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 shrink-0 rounded-xl border-[2.5px] border-[#1E1B18] flex items-center justify-center font-display font-bold text-sm ${
                    d.isCompleted
                      ? 'bg-[#4ADE80]'
                      : d.isLocked
                      ? 'bg-slate-300'
                      : 'bg-[#FEF08A]'
                  }`}
                >
                  {d.isLocked ? (
                    <Lock className="w-4 h-4" />
                  ) : d.isCompleted ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                </div>
                <div className="text-left min-w-0">
                  <div className="font-display font-bold text-base leading-tight">
                    Day {d.dayNumber}
                  </div>
                  <div className="font-hand text-xs text-slate-600 tabular-nums">
                    {d.isCoolingNext
                      ? avail.requiresLogin
                        ? 'Sign in · Unlocks 24 hrs after login'
                        : `Unlocks in ${formatDailyCountdown(avail.remainingMs)}`
                      : d.isLocked
                      ? `Unlocks 24 hrs after Day ${d.dayNumber - 1}`
                      : d.isCompleted
                      ? 'Completed · Reward Claimed'
                      : `Available · +${DAILY_REWARD_AMOUNT} Lightbulbs`}
                  </div>
                </div>
              </div>

              {!d.isLocked && (
                <span className="font-display font-bold text-xs px-2.5 py-1 rounded-lg bg-[#F8FAFC] border-2 border-[#1E1B18] shrink-0">
                  {d.isCompleted ? 'REPLAY' : 'SOLVE'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Previous / Next Day Range Navigation */}
      <footer className="flex items-center justify-between pt-1 pb-1 shrink-0">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setPage((v) => Math.max(0, v - 1));
          }}
          disabled={page <= 0}
          className="sketch-btn h-11 px-4 rounded-xl bg-white disabled:opacity-40 flex items-center gap-1 font-display font-bold text-sm"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          Previous Days
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            setPage((v) => v + 1);
          }}
          className="sketch-btn h-11 px-4 rounded-xl bg-white flex items-center gap-1 font-display font-bold text-sm"
        >
          Next Days
          <ChevronRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </footer>
    </div>
  );
};
