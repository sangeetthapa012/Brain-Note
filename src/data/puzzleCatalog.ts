import { PuzzleDefinition } from '../types/game';
import { PUZZLES_PART_1 } from './puzzlesPart1';
import { PUZZLES_PART_2 } from './puzzlesPart2';
import { PUZZLES_PART_3 } from './puzzlesPart3';
import {
  generatePuzzleForSeed,
  getDifficultyTierForLevel,
  getRewardForTier,
} from './puzzleGenerator';
import { DAILY_REWARD_AMOUNT } from '../utils/currencyManager';

const HANDCRAFTED: PuzzleDefinition[] = [
  ...PUZZLES_PART_1,
  ...PUZZLES_PART_2,
  ...PUZZLES_PART_3,
];

const HANDCRAFTED_MAP = new Map<number, PuzzleDefinition>(
  HANDCRAFTED.map((p) => [p.level, p])
);

export function getPuzzleForLevel(level: number): PuzzleDefinition {
  const found = HANDCRAFTED_MAP.get(level);
  if (found) {
    const difficulty = found.difficulty ?? getDifficultyTierForLevel(level);
    return {
      ...found,
      difficulty,
      rewardAmount: Math.max(found.rewardAmount, getRewardForTier(difficulty)),
    };
  }
  return generatePuzzleForSeed(level, level * 37 + 19, undefined, 'lvl');
}

export function getDailyPuzzle(dateStr: string): PuzzleDefinition {
  const dayMatch = /^day-(\d+)$/.exec(dateStr);
  const dayNum = dayMatch ? Number(dayMatch[1]) : null;
  const numeric = dayNum
    ? dayNum * 1009 + 202600
    : Number(dateStr.replace(/-/g, '')) || 20260101;
  const puzzle = generatePuzzleForSeed(
    (numeric % 450) + 180,
    numeric + 99991,
    DAILY_REWARD_AMOUNT,
    `daily_${dateStr}`
  );
  return {
    ...puzzle,
    id: `daily_${dateStr}`,
    difficulty: 'Tricky',
    rewardAmount: DAILY_REWARD_AMOUNT,
    question: `${dayNum ? `Day ${dayNum}` : 'Daily Challenge'}: ${puzzle.question}`,
  };
}
