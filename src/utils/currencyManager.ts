import { CurrencyTransaction, GameProgress } from '../types/game';

export const HINT_COST = 10;
export const REVEAL_COST = 25;
export const SKIP_COST = 20;
export const VIDEO_REWARD_AMOUNT = 15;
export const SHARE_REWARD_AMOUNT = 25;
export const MILESTONE_REWARD_AMOUNT = 25;
export const LEVEL_REWARD_AMOUNT = 10;
export const DAILY_REWARD_AMOUNT = 25;
export const INITIAL_LIGHTBULBS = 50;

export function addLightbulbs(
  progress: GameProgress,
  amount: number,
  label: string
): GameProgress {
  if (amount <= 0) return progress;
  const tx: CurrencyTransaction = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label,
    amount,
    timestamp: Date.now(),
  };
  return {
    ...progress,
    lightbulbs: progress.lightbulbs + amount,
    transactions: [tx, ...progress.transactions].slice(0, 40),
  };
}

export function spendLightbulbs(
  progress: GameProgress,
  cost: number,
  label: string
): { success: boolean; nextProgress: GameProgress } {
  if (cost < 0 || progress.lightbulbs < cost) {
    return { success: false, nextProgress: progress };
  }
  const tx: CurrencyTransaction = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label,
    amount: -cost,
    timestamp: Date.now(),
  };
  return {
    success: true,
    nextProgress: {
      ...progress,
      lightbulbs: Math.max(0, progress.lightbulbs - cost),
      transactions: [tx, ...progress.transactions].slice(0, 40),
    },
  };
}
