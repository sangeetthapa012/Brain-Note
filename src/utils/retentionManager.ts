import { GameProgress, PaperTheme, RetentionData, SolveMeta } from '../types/game';

const RETENTION_STORAGE_KEY = 'brainnote_retention_v1';

export const FIRST_TRY_BONUS_BULBS = 5;

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  rewardBulbs: number;
  icon: 'spark' | 'flame' | 'trophy' | 'star' | 'target' | 'bolt' | 'calendar' | 'palette' | 'crown' | 'gem';
  getProgress: (r: RetentionData, p: GameProgress) => { current: number; goal: number };
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first_spark',
    title: 'First Spark',
    description: 'Solve your very first puzzle',
    rewardBulbs: 10,
    icon: 'spark',
    getProgress: (_r, p) => ({ current: Math.min(1, p.completedLevels.length), goal: 1 }),
  },
  {
    id: 'sharp_shooter',
    title: 'Sharp Shooter',
    description: 'Solve 5 levels on the first try with no hints',
    rewardBulbs: 15,
    icon: 'target',
    getProgress: (r) => ({ current: Math.min(5, r.firstTrySolves), goal: 5 }),
  },
  {
    id: 'speed_thinker',
    title: 'Speed Thinker',
    description: 'Solve any level in under 10 seconds',
    rewardBulbs: 15,
    icon: 'bolt',
    getProgress: (r) => ({
      current: r.fastestSolveMs !== null && r.fastestSolveMs <= 10000 ? 1 : 0,
      goal: 1,
    }),
  },
  {
    id: 'level_10',
    title: 'Sketch Apprentice',
    description: 'Complete 10 levels',
    rewardBulbs: 15,
    icon: 'star',
    getProgress: (_r, p) => ({ current: Math.min(10, p.completedLevels.length), goal: 10 }),
  },
  {
    id: 'hot_streak_3',
    title: 'Hot Streak',
    description: 'Reach a 3-day solving streak',
    rewardBulbs: 20,
    icon: 'flame',
    getProgress: (r) => ({ current: Math.min(3, r.bestStreak), goal: 3 }),
  },
  {
    id: 'daily_devotee',
    title: 'Daily Devotee',
    description: 'Complete 3 Daily Challenges',
    rewardBulbs: 20,
    icon: 'calendar',
    getProgress: (_r, p) => ({ current: Math.min(3, p.daily.completedDates.length), goal: 3 }),
  },
  {
    id: 'level_25',
    title: 'Notebook Regular',
    description: 'Complete 25 levels',
    rewardBulbs: 25,
    icon: 'trophy',
    getProgress: (_r, p) => ({ current: Math.min(25, p.completedLevels.length), goal: 25 }),
  },
  {
    id: 'perfectionist_20',
    title: 'Star Collector',
    description: 'Earn 30 total stars across levels',
    rewardBulbs: 25,
    icon: 'star',
    getProgress: (r) => ({ current: Math.min(30, getTotalStars(r)), goal: 30 }),
  },
  {
    id: 'theme_stylist',
    title: 'Paper Stylist',
    description: 'Try 2 different notebook paper themes',
    rewardBulbs: 10,
    icon: 'palette',
    getProgress: (r) => ({ current: Math.min(2, r.themesTried.length), goal: 2 }),
  },
  {
    id: 'week_warrior',
    title: 'Week Warrior',
    description: 'Reach a 7-day solving streak',
    rewardBulbs: 35,
    icon: 'flame',
    getProgress: (r) => ({ current: Math.min(7, r.bestStreak), goal: 7 }),
  },
  {
    id: 'bulb_hoarder',
    title: 'Bright Mind',
    description: 'Hold 200 or more lightbulbs at once',
    rewardBulbs: 20,
    icon: 'gem',
    getProgress: (_r, p) => ({ current: Math.min(200, p.lightbulbs), goal: 200 }),
  },
  {
    id: 'level_100',
    title: 'Brain Master',
    description: 'Complete 100 levels',
    rewardBulbs: 50,
    icon: 'crown',
    getProgress: (_r, p) => ({ current: Math.min(100, p.completedLevels.length), goal: 100 }),
  },
];

export const PAPER_THEMES: {
  id: PaperTheme;
  label: string;
  swatchBg: string;
  swatchLine: string;
  swatchInk: string;
}[] = [
  {
    id: 'cream',
    label: 'Cream',
    swatchBg: '#fffdf7',
    swatchLine: '#93c5fd',
    swatchInk: '#1e1b18',
  },
  {
    id: 'grid',
    label: 'Grid',
    swatchBg: '#f6fbf6',
    swatchLine: '#86efac',
    swatchInk: '#14291b',
  },
  {
    id: 'blueprint',
    label: 'Blueprint',
    swatchBg: '#1d4ed8',
    swatchLine: 'rgba(255,255,255,0.45)',
    swatchInk: '#f8fafc',
  },
  {
    id: 'night',
    label: 'Night',
    swatchBg: '#1c1917',
    swatchLine: 'rgba(253,224,71,0.35)',
    swatchInk: '#fef3c7',
  },
];

export function getLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDayKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDayKey(prev);
}

/** Escalating lightbulb bonus for consecutive daily streaks */
export function getStreakBonusAmount(streak: number): number {
  if (streak <= 1) return 5;
  if (streak === 2) return 8;
  if (streak === 3) return 12;
  if (streak === 4) return 15;
  if (streak === 5) return 20;
  if (streak === 6) return 25;
  return 30;
}

export function getEffectiveCurrentStreak(data: RetentionData): number {
  if (!data.lastStreakDay || data.currentStreak <= 0) return 0;
  const today = getLocalDayKey();
  const yesterday = getYesterdayDayKey();
  if (data.lastStreakDay === today || data.lastStreakDay === yesterday) {
    return data.currentStreak;
  }
  return 0;
}

export function getDefaultRetentionData(): RetentionData {
  return {
    paperTheme: 'cream',
    currentStreak: 0,
    bestStreak: 0,
    lastStreakDay: null,
    starsByLevel: {},
    bestTimeMsByLevel: {},
    firstTryLevels: [],
    totalAttempts: 0,
    totalMistakes: 0,
    totalHintsUsed: 0,
    totalSolves: 0,
    firstTrySolves: 0,
    fastestSolveMs: null,
    dailySolvesCount: 0,
    themesTried: ['cream'],
    claimedBadges: [],
  };
}

export function loadRetentionData(): RetentionData {
  try {
    const raw = localStorage.getItem(RETENTION_STORAGE_KEY);
    if (!raw) return getDefaultRetentionData();
    const parsed = JSON.parse(raw) as Partial<RetentionData>;
    const defaults = getDefaultRetentionData();
    const paperTheme: PaperTheme =
      parsed.paperTheme && ['cream', 'grid', 'blueprint', 'night'].includes(parsed.paperTheme)
        ? parsed.paperTheme
        : 'cream';
    return {
      ...defaults,
      ...parsed,
      paperTheme,
      starsByLevel:
        parsed.starsByLevel && typeof parsed.starsByLevel === 'object'
          ? parsed.starsByLevel
          : {},
      bestTimeMsByLevel:
        parsed.bestTimeMsByLevel && typeof parsed.bestTimeMsByLevel === 'object'
          ? parsed.bestTimeMsByLevel
          : {},
      firstTryLevels: Array.isArray(parsed.firstTryLevels) ? parsed.firstTryLevels : [],
      themesTried:
        Array.isArray(parsed.themesTried) && parsed.themesTried.length > 0
          ? parsed.themesTried
          : [paperTheme],
      claimedBadges: Array.isArray(parsed.claimedBadges) ? parsed.claimedBadges : [],
    };
  } catch {
    return getDefaultRetentionData();
  }
}

export function saveRetentionData(data: RetentionData): void {
  try {
    localStorage.setItem(RETENTION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetRetentionData(): RetentionData {
  const current = loadRetentionData();
  const fresh: RetentionData = {
    ...getDefaultRetentionData(),
    paperTheme: current.paperTheme,
    themesTried: [current.paperTheme],
  };
  saveRetentionData(fresh);
  return fresh;
}

export function computeStarsForSolve(meta: SolveMeta): 1 | 2 | 3 {
  if (meta.usedReveal) return 1;
  if (meta.mistakes === 0 && !meta.usedHint) return 3;
  if (meta.mistakes <= 1 && !meta.usedHint) return 2;
  if (meta.mistakes === 0 && meta.usedHint) return 2;
  return 1;
}

export function recordRetentionTheme(
  prev: RetentionData,
  paperTheme: PaperTheme
): RetentionData {
  const themesTried = prev.themesTried.includes(paperTheme)
    ? prev.themesTried
    : [...prev.themesTried, paperTheme];
  return {
    ...prev,
    paperTheme,
    themesTried,
  };
}

export function recordRetentionMistake(prev: RetentionData): RetentionData {
  return {
    ...prev,
    totalMistakes: prev.totalMistakes + 1,
    totalAttempts: prev.totalAttempts + 1,
  };
}

export function recordRetentionHintUsed(prev: RetentionData): RetentionData {
  return {
    ...prev,
    totalHintsUsed: prev.totalHintsUsed + 1,
  };
}

export function recordRetentionSolve(
  prev: RetentionData,
  opts: {
    level: number;
    isDaily: boolean;
    alreadyCleared: boolean;
    meta: SolveMeta;
  }
): {
  next: RetentionData;
  earnedStars: 1 | 2 | 3;
  firstTryBonus: number;
  streakBonus: number;
  newStreak: number;
} {
  const earnedStars = computeStarsForSolve(opts.meta);
  const isFirstTryClean = opts.meta.mistakes === 0 && !opts.meta.usedHint && !opts.meta.usedReveal;
  const firstTryBonus =
    !opts.alreadyCleared && !opts.isDaily && isFirstTryClean ? FIRST_TRY_BONUS_BULBS : 0;

  const today = getLocalDayKey();
  const yesterday = getYesterdayDayKey();
  let currentStreak = prev.currentStreak;
  let lastStreakDay = prev.lastStreakDay;
  let streakBonus = 0;

  if (lastStreakDay !== today) {
    currentStreak = lastStreakDay === yesterday ? prev.currentStreak + 1 : 1;
    lastStreakDay = today;
    streakBonus = getStreakBonusAmount(currentStreak);
  }
  const bestStreak = Math.max(prev.bestStreak, currentStreak);

  const starsByLevel = { ...prev.starsByLevel };
  const bestTimeMsByLevel = { ...prev.bestTimeMsByLevel };
  const firstTryLevels = [...prev.firstTryLevels];

  if (!opts.isDaily) {
    const prevStars = starsByLevel[opts.level] ?? 0;
    if (earnedStars > prevStars) {
      starsByLevel[opts.level] = earnedStars;
    }
    const prevBest = bestTimeMsByLevel[opts.level];
    if (opts.meta.durationMs > 0 && (prevBest === undefined || opts.meta.durationMs < prevBest)) {
      bestTimeMsByLevel[opts.level] = Math.round(opts.meta.durationMs);
    }
    if (isFirstTryClean && !firstTryLevels.includes(opts.level)) {
      firstTryLevels.push(opts.level);
    }
  }

  const fastestSolveMs =
    opts.meta.durationMs > 0
      ? prev.fastestSolveMs === null
        ? Math.round(opts.meta.durationMs)
        : Math.min(prev.fastestSolveMs, Math.round(opts.meta.durationMs))
      : prev.fastestSolveMs;

  const next: RetentionData = {
    ...prev,
    currentStreak,
    bestStreak,
    lastStreakDay,
    starsByLevel,
    bestTimeMsByLevel,
    firstTryLevels,
    totalAttempts: prev.totalAttempts + 1,
    totalSolves: prev.totalSolves + 1,
    firstTrySolves: prev.firstTrySolves + (isFirstTryClean && !opts.alreadyCleared ? 1 : 0),
    fastestSolveMs,
    dailySolvesCount: prev.dailySolvesCount + (opts.isDaily && !opts.alreadyCleared ? 1 : 0),
  };

  return {
    next,
    earnedStars,
    firstTryBonus,
    streakBonus,
    newStreak: currentStreak,
  };
}

export function getTotalStars(data: RetentionData): number {
  return Object.values(data.starsByLevel).reduce((sum, s) => sum + s, 0);
}

export function getAccuracyPercent(data: RetentionData): number {
  if (data.totalAttempts <= 0) return 100;
  const accurate = Math.max(0, data.totalAttempts - data.totalMistakes);
  return Math.round((accurate / data.totalAttempts) * 100);
}

export function getUnclaimedBadgeCount(data: RetentionData, progress: GameProgress): number {
  return BADGE_DEFINITIONS.filter((b) => {
    if (data.claimedBadges.includes(b.id)) return false;
    const { current, goal } = b.getProgress(data, progress);
    return current >= goal;
  }).length;
}

export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || ms <= 0) return '--';
  const totalSec = ms / 1000;
  if (totalSec < 60) {
    return `${totalSec.toFixed(1)}s`;
  }
  const mins = Math.floor(totalSec / 60);
  const secs = Math.round(totalSec % 60);
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}
