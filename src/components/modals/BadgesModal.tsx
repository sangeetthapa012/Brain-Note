import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Calendar,
  Check,
  Crown,
  Flame,
  Gem,
  Palette,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { ModalShell } from './ModalShell';
import { GameProgress, RetentionData } from '../../types/game';
import {
  BADGE_DEFINITIONS,
  BadgeDefinition,
  formatDuration,
  getAccuracyPercent,
  getEffectiveCurrentStreak,
  getStreakBonusAmount,
  getTotalStars,
} from '../../utils/retentionManager';
import { soundEngine } from '../../utils/sound';

interface BadgesModalProps {
  progress: GameProgress;
  retention: RetentionData;
  onClaimBadge: (badgeId: string, rewardBulbs: number, title: string) => void;
  onClose: () => void;
}

const renderBadgeIcon = (icon: BadgeDefinition['icon']) => {
  switch (icon) {
    case 'spark':
      return <Sparkles className="w-5 h-5" />;
    case 'flame':
      return <Flame className="w-5 h-5 fill-[#FB923C] text-[#1E1B18]" />;
    case 'trophy':
      return <Trophy className="w-5 h-5" />;
    case 'star':
      return <Star className="w-5 h-5 fill-[#FACC15] text-[#1E1B18]" />;
    case 'target':
      return <Target className="w-5 h-5" />;
    case 'bolt':
      return <Zap className="w-5 h-5 fill-[#FDE047] text-[#1E1B18]" />;
    case 'calendar':
      return <Calendar className="w-5 h-5" />;
    case 'palette':
      return <Palette className="w-5 h-5" />;
    case 'crown':
      return <Crown className="w-5 h-5 fill-[#FACC15] text-[#1E1B18]" />;
    case 'gem':
      return <Gem className="w-5 h-5" />;
  }
};

export const BadgesModal: React.FC<BadgesModalProps> = ({
  progress,
  retention,
  onClaimBadge,
  onClose,
}) => {
  const [tab, setTab] = useState<'badges' | 'stats'>('badges');
  const activeStreak = getEffectiveCurrentStreak(retention);
  const totalStars = getTotalStars(retention);
  const accuracy = getAccuracyPercent(retention);

  const unlockedCount = BADGE_DEFINITIONS.filter((b) => {
    const { current, goal } = b.getProgress(retention, progress);
    return current >= goal;
  }).length;

  return (
    <ModalShell title="BADGES & STATS" accentColor="#FEF08A" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setTab('badges');
            }}
            className={`sketch-btn py-2 rounded-xl flex items-center justify-center gap-1.5 font-display font-bold text-sm ${
              tab === 'badges' ? 'bg-[#FB923C]' : 'bg-white'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Badges ({unlockedCount}/{BADGE_DEFINITIONS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTap();
              setTab('stats');
            }}
            className={`sketch-btn py-2 rounded-xl flex items-center justify-center gap-1.5 font-display font-bold text-sm ${
              tab === 'stats' ? 'bg-[#BAE6FD]' : 'bg-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Stats</span>
          </button>
        </div>

        {tab === 'badges' ? (
          <div className="flex flex-col gap-2.5">
            {BADGE_DEFINITIONS.map((badge) => {
              const { current, goal } = badge.getProgress(retention, progress);
              const unlocked = current >= goal;
              const claimed = retention.claimedBadges.includes(badge.id);
              const pct = Math.min(100, Math.round((current / Math.max(1, goal)) * 100));

              return (
                <div
                  key={badge.id}
                  className={`p-3 rounded-2xl border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] flex items-center gap-3 ${
                    claimed
                      ? 'bg-[#DCFCE7]'
                      : unlocked
                      ? 'bg-[#FEF08A]'
                      : 'bg-white'
                  }`}
                >
                  <div
                    className={`w-11 h-11 shrink-0 rounded-xl border-[2.5px] border-[#1E1B18] flex items-center justify-center ${
                      unlocked ? 'bg-[#FDE047]' : 'bg-slate-200 opacity-70'
                    }`}
                  >
                    {renderBadgeIcon(badge.icon)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm leading-tight truncate">
                        {badge.title}
                      </span>
                      {claimed ? (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-display font-bold text-emerald-800 shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          Claimed
                        </span>
                      ) : unlocked ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playCoin();
                            onClaimBadge(badge.id, badge.rewardBulbs, badge.title);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#4ADE80] border-2 border-[#1E1B18] font-display font-bold text-xs shadow-[0_2px_0_#1E1B18] active:translate-y-0.5 shrink-0"
                        >
                          +{badge.rewardBulbs} 💡
                        </button>
                      ) : (
                        <span className="text-[11px] font-display font-bold text-slate-500 shrink-0 tabular-nums">
                          {current}/{goal}
                        </span>
                      )}
                    </div>

                    <p className="font-hand text-xs text-slate-700 leading-snug mt-0.5">
                      {badge.description}
                    </p>

                    {!unlocked && (
                      <div className="w-full h-2 mt-1.5 rounded-full bg-slate-200 border border-[#1E1B18]/40 overflow-hidden">
                        <div
                          className="h-full bg-[#FB923C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Streak Highlight */}
            <div className="p-3.5 rounded-2xl bg-[#FED7AA] border-[2.5px] border-[#1E1B18] shadow-[0_3px_0_#1E1B18] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-[#FB923C] border-[2.5px] border-[#1E1B18] flex items-center justify-center">
                  <Flame className="w-6 h-6 fill-[#FEF08A] text-[#1E1B18]" />
                </div>
                <div>
                  <div className="font-display font-bold text-base leading-tight">
                    {activeStreak} Day Streak
                  </div>
                  <div className="font-hand text-xs text-slate-800">
                    Best: {retention.bestStreak} days · Next bonus: +{getStreakBonusAmount(activeStreak + 1)} 💡
                  </div>
                </div>
              </div>
            </div>

            {/* 2x3 Stats Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-[#1E1B18]">
                  {accuracy}%
                </div>
                <div className="font-hand text-xs text-slate-600">Accuracy</div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-amber-600">
                  {totalStars} ★
                </div>
                <div className="font-hand text-xs text-slate-600">Total Stars</div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-emerald-700">
                  {retention.firstTrySolves}
                </div>
                <div className="font-hand text-xs text-slate-600">First-Try Solves</div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-sky-700">
                  {formatDuration(retention.fastestSolveMs)}
                </div>
                <div className="font-hand text-xs text-slate-600">Fastest Solve</div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-purple-700">
                  {retention.totalHintsUsed}
                </div>
                <div className="font-hand text-xs text-slate-600">Hints Used</div>
              </div>

              <div className="p-3 rounded-2xl bg-white border-[2.5px] border-[#1E1B18] shadow-[0_2px_0_#1E1B18] text-center">
                <div className="font-display font-bold text-2xl tabular-nums text-[#1E1B18]">
                  {progress.completedLevels.length}
                </div>
                <div className="font-hand text-xs text-slate-600">Levels Cleared</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
