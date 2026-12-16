import { DailyStatus, GameProgress } from '../types/game';
import { INITIAL_LIGHTBULBS } from './currencyManager';

const STORAGE_KEY = 'brainnote_quiz_save_v1';
export const MAX_LEVELS = 669;
export const DAILY_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function shiftDateKey(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function getDailyDayKey(dayNumber: number): string {
  return `day-${Math.max(1, Math.floor(dayNumber))}`;
}

export function getCurrentDailyDayNumber(completedDates: string[]): number {
  let day = 1;
  while (completedDates.includes(getDailyDayKey(day))) {
    day += 1;
  }
  return day;
}

export interface DailyAvailabilityInfo {
  nextDayNumber: number;
  displayDayNumber: number;
  isNewDayUnlocked: boolean;
  requiresLogin: boolean;
  nextUnlockAt: number | null;
  remainingMs: number;
}

/**
 * Users can complete 1 daily level immediately; each subsequent daily level
 * unlocks 24 hours after user login (and at least 24 hours after the last daily completion).
 */
export function getDailyAvailability(
  daily: DailyStatus,
  isSignedIn: boolean,
  nowMs = Date.now()
): DailyAvailabilityInfo {
  const nextDayNumber = getCurrentDailyDayNumber(daily.completedDates);
  const completedCount = daily.completedDates.length;

  if (completedCount === 0) {
    return {
      nextDayNumber: 1,
      displayDayNumber: 1,
      isNewDayUnlocked: true,
      requiresLogin: false,
      nextUnlockAt: null,
      remainingMs: 0,
    };
  }

  const loginAt = typeof daily.loginAt === 'number' && daily.loginAt > 0 ? daily.loginAt : null;
  const lastCompletedAt =
    typeof daily.lastCompletedAt === 'number' && daily.lastCompletedAt > 0
      ? daily.lastCompletedAt
      : null;

  if (!isSignedIn && loginAt === null) {
    return {
      nextDayNumber,
      displayDayNumber: Math.max(1, nextDayNumber - 1),
      isNewDayUnlocked: false,
      requiresLogin: true,
      nextUnlockAt: null,
      remainingMs: DAILY_COOLDOWN_MS,
    };
  }

  const anchorAt = Math.max(loginAt ?? 0, lastCompletedAt ?? 0);
  const nextUnlockAt = anchorAt > 0 ? anchorAt + DAILY_COOLDOWN_MS : nowMs + DAILY_COOLDOWN_MS;
  const remainingMs = Math.max(0, nextUnlockAt - nowMs);
  const isNewDayUnlocked = remainingMs === 0;

  return {
    nextDayNumber,
    displayDayNumber: isNewDayUnlocked ? nextDayNumber : Math.max(1, nextDayNumber - 1),
    isNewDayUnlocked,
    requiresLogin: false,
    nextUnlockAt,
    remainingMs,
  };
}

export function formatDailyCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function formatDailyLabel(key: string): string {
  const match = /^day-(\d+)$/.exec(key);
  if (match) {
    return `Day ${match[1]}`;
  }
  return formatDisplayDate(key);
}

export function createInitialProgress(): GameProgress {
  return {
    currentLevel: 1,
    highestUnlockedLevel: 1,
    completedLevels: [],
    skippedLevels: [],
    unlockedHints: [],
    revealedAnswers: [],
    lightbulbs: INITIAL_LIGHTBULBS,
    transactions: [
      {
        id: 'tx_welcome',
        label: 'Welcome Starter Lightbulbs',
        amount: INITIAL_LIGHTBULBS,
        timestamp: Date.now(),
      },
    ],
    daily: {
      completedDates: [],
      lastCompletedAt: null,
      loginAt: null,
    },
    settings: {
      soundEnabled: true,
      musicEnabled: false,
      vibrationEnabled: true,
      language: 'en',
    },
    rating: {
      stars: 0,
      submittedAt: null,
    },
    shop: {
      isVip: false,
      adsRemoved: false,
      claimedSocials: [],
      claimedGrantBulbs: 0,
    },
  };
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      lightbulbs: Math.max(0, parsed.lightbulbs ?? base.lightbulbs),
      highestUnlockedLevel: Math.min(
        MAX_LEVELS,
        Math.max(1, parsed.highestUnlockedLevel ?? 1)
      ),
      currentLevel: Math.min(MAX_LEVELS, Math.max(1, parsed.currentLevel ?? 1)),
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      skippedLevels: Array.isArray(parsed.skippedLevels) ? parsed.skippedLevels : [],
      unlockedHints: Array.isArray(parsed.unlockedHints) ? parsed.unlockedHints : [],
      revealedAnswers: Array.isArray(parsed.revealedAnswers) ? parsed.revealedAnswers : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : base.transactions,
      daily: {
        completedDates: Array.isArray(parsed.daily?.completedDates)
          ? parsed.daily.completedDates
          : [],
        lastCompletedAt:
          typeof parsed.daily?.lastCompletedAt === 'number' && parsed.daily.lastCompletedAt > 0
            ? parsed.daily.lastCompletedAt
            : null,
        loginAt:
          typeof parsed.daily?.loginAt === 'number' && parsed.daily.loginAt > 0
            ? parsed.daily.loginAt
            : null,
      },
      settings: {
        ...base.settings,
        ...(parsed.settings ?? {}),
      },
      rating: {
        ...base.rating,
        ...(parsed.rating ?? {}),
      },
      shop: {
        isVip: Boolean(parsed.shop?.isVip),
        adsRemoved: Boolean(parsed.shop?.adsRemoved),
        claimedSocials: Array.isArray(parsed.shop?.claimedSocials)
          ? parsed.shop.claimedSocials
          : [],
        claimedGrantBulbs: Math.max(0, parsed.shop?.claimedGrantBulbs ?? 0),
      },
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgressStorage(): GameProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}
