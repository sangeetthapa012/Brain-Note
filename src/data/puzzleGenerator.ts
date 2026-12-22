import { ArtKind, DifficultyTier, PuzzleCategory, PuzzleDefinition } from '../types/game';

/**
 * Deterministic PRNG for levels 116..669 and Daily Challenges.
 * Progressively scales puzzle complexity, grid sizes, math depth, decoys, and logic rules
 * across 5 difficulty tiers as level increases.
 */
function seededRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getDifficultyTierForLevel(level: number): DifficultyTier {
  if (level <= 30) return 'Easy';
  if (level <= 70) return 'Medium';
  if (level <= 180) return 'Tricky';
  if (level <= 360) return 'Hard';
  return 'Master';
}

export function getRewardForTier(tier: DifficultyTier): number {
  switch (tier) {
    case 'Easy':
    case 'Medium':
      return 10;
    case 'Tricky':
      return 12;
    case 'Hard':
      return 15;
    case 'Master':
      return 20;
  }
}

const DRAG_PAIRS: {
  drag: ArtKind;
  target: ArtKind;
  obstacle: ArtKind;
  decoys: ArtKind[];
  q: string;
  hint: string;
  ok: string;
}[] = [
  { drag: 'bone', target: 'dog', obstacle: 'rock', decoys: ['apple', 'shoe'], q: 'Give the loyal dog its bone!', hint: 'Move anything blocking the dog, then drag the bone.', ok: 'Happy pup!' },
  { drag: 'carrot', target: 'rabbit', obstacle: 'box', decoys: ['bone', 'lemon'], q: 'Feed the hungry bunny!', hint: 'Clear the obstacle and feed the carrot to the bunny.', ok: 'Crunchy snack!' },
  { drag: 'key', target: 'chest', obstacle: 'rock', decoys: ['coin', 'hammer'], q: 'Unlock the treasure chest!', hint: 'Slide the heavy rock off the chest, then use the key.', ok: 'Treasure unlocked!' },
  { drag: 'umbrella', target: 'cake', obstacle: 'cloud', decoys: ['hat', 'book'], q: 'Shield the cake with the umbrella!', hint: 'Clear the cloud and place the umbrella over the cake.', ok: 'Cake stays dry!' },
  { drag: 'ice_cube', target: 'coffee', obstacle: 'book', decoys: ['lemon', 'cookie'], q: 'Make an iced coffee!', hint: 'Uncover the coffee and drop the ice cube in.', ok: 'Cool brew!' },
  { drag: 'crown', target: 'lion', obstacle: 'box', decoys: ['hat', 'glasses'], q: 'Crown the Lion King!', hint: 'Clear the box and place the crown on the lion.', ok: 'Royal majesty!' },
  { drag: 'battery', target: 'bulb_off', obstacle: 'rock', decoys: ['magnet', 'key'], q: 'Power up the light bulb!', hint: 'Move the rock away and connect the battery.', ok: 'Bright spark!' },
  { drag: 'magnet', target: 'coin', obstacle: 'box', decoys: ['feather', 'leaf'], q: 'Collect the coin with the magnet!', hint: 'Move the box off the coin, then bring the magnet.', ok: 'Clink! Collected.' },
  { drag: 'glasses', target: 'owl', obstacle: 'cloud', decoys: ['hat', 'crown'], q: 'Help the scholarly owl read clearly!', hint: 'Clear the cloud and drag glasses to the owl.', ok: 'Wise and stylish!' },
  { drag: 'watering_can', target: 'flower_wilted', obstacle: 'rock', decoys: ['coffee', 'milk'], q: 'Water the thirsty flower!', hint: 'Move the rock aside and use the watering can.', ok: 'Freshly watered!' },
];

const ODD_ITEMS: { art: ArtKind; name: string; hint: string }[] = [
  { art: 'watermelon', name: 'watermelon slice', hint: 'Check the seeds on every slice!' },
  { art: 'donut', name: 'donut', hint: 'Look at the frosting color!' },
  { art: 'leaf', name: 'leaf', hint: 'Check the stem color!' },
  { art: 'star', name: 'star', hint: 'Count the points on each star!' },
  { art: 'apple', name: 'apple', hint: 'Check for a missing leaf!' },
];

const SEQUENCE_SETS: {
  q: string;
  items: { id: string; art: ArtKind; label: string; text?: string }[];
  hint: string;
}[] = [
  {
    q: 'Tap the creatures from SMALLEST to LARGEST!',
    items: [
      { id: 's1', art: 'ant', label: 'Ant' },
      { id: 's2', art: 'mouse', label: 'Mouse' },
      { id: 's3', art: 'frog', label: 'Frog' },
      { id: 's4', art: 'dog', label: 'Dog' },
      { id: 's5', art: 'lion', label: 'Lion' },
      { id: 's6', art: 'whale', label: 'Whale' },
    ],
    hint: 'Ant → Mouse → Frog → Dog → Lion → Whale!',
  },
  {
    q: 'Tap the vehicles from SLOWEST to FASTEST!',
    items: [
      { id: 'v1', art: 'turtle', label: 'Turtle' },
      { id: 'v2', art: 'bike', label: 'Bike' },
      { id: 'v3', art: 'boat', label: 'Sailboat' },
      { id: 'v4', art: 'bus', label: 'Bus' },
      { id: 'v5', art: 'car', label: 'Sports Car' },
      { id: 'v6', art: 'rocket', label: 'Rocket' },
    ],
    hint: 'Turtle → Bike → Sailboat → Bus → Sports Car → Rocket!',
  },
  {
    q: 'Tap the numbers from LOWEST to HIGHEST!',
    items: [
      { id: 'n1', art: 'number_tile', label: '', text: '17' },
      { id: 'n2', art: 'number_tile', label: '', text: '29' },
      { id: 'n3', art: 'number_tile', label: '', text: '43' },
      { id: 'n4', art: 'number_tile', label: '', text: '68' },
      { id: 'n5', art: 'number_tile', label: '', text: '84' },
      { id: 'n6', art: 'number_tile', label: '', text: '95' },
    ],
    hint: 'Order strictly from smallest number to largest number!',
  },
];

export function generatePuzzleForSeed(
  level: number,
  seed: number,
  overrideReward?: number,
  idPrefix = 'lvl'
): PuzzleDefinition {
  const rng = seededRng(seed * 7919 + level * 104729);
  const difficulty = getDifficultyTierForLevel(level);
  const rewardAmount = overrideReward ?? getRewardForTier(difficulty);
  const tierNum =
    difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : difficulty === 'Tricky' ? 3 : difficulty === 'Hard' ? 4 : 5;

  const templateIndex = (level + Math.floor(rng() * 100)) % 14;

  const categories: PuzzleCategory[] = [
    'Logic',
    'Observation',
    'Counting',
    'Math',
    'Lateral',
    'Manipulation',
    'Pattern',
    'Spatial',
    'Everyday',
    'Visual',
  ];
  const category = categories[level % categories.length];

  // 0: Number Pyramid (scales from 3-row to 4-row & reverse-solve algebraic pyramids!)
  if (templateIndex === 0) {
    if (tierNum <= 3) {
      // 3-row pyramid with larger numbers or missing base cell in tier 3
      const a = 3 + Math.floor(rng() * (6 + tierNum * 4));
      const b = 3 + Math.floor(rng() * (6 + tierNum * 4));
      const c = 3 + Math.floor(rng() * (6 + tierNum * 4));
      const peak = a + 2 * b + c;

      if (tierNum === 3 && rng() > 0.45) {
        // Reverse solve missing bottom-left number!
        return {
          id: `${idPrefix}_${level}`,
          level,
          category: 'Math',
          difficulty,
          question: `Solve for "?" in the base of this sum pyramid (peak = ${peak})!`,
          interactionType: 'number_entry',
          objects: [],
          hint: `Peak ${peak} = (? + ${b}) + (${b} + ${c}) = ? + ${2 * b + c}.`,
          answerExplanation: `${peak} − ${2 * b + c} = ${a}!`,
          successResponse: `${a}! Reverse pyramid algebra mastered.`,
          failureResponse: 'Subtract the known right sum from the peak!',
          rewardAmount,
          config: {
            correctNumber: a,
            diagram: 'number_pyramid',
            diagramData: { bottom: ['?', b, c], topValue: peak },
          },
        };
      }

      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Math',
        difficulty,
        question: `Find the missing top number of this sum pyramid!`,
        interactionType: 'number_entry',
        objects: [],
        hint: `Add neighbors upward: ${a}+${b}=${a + b} and ${b}+${c}=${b + c}.`,
        answerExplanation: `(${a}+${b}) + (${b}+${c}) = ${a + b} + ${b + c} = ${peak}!`,
        successResponse: `${peak}! Pyramid solved cleanly.`,
        failureResponse: 'Sum adjacent blocks going from bottom to top!',
        rewardAmount,
        config: {
          correctNumber: peak,
          diagram: 'number_pyramid',
          diagramData: { bottom: [a, b, c] },
        },
      };
    }

    // Tier 4 & 5: 4-row pyramid (4 base blocks -> 10 total blocks!)
    const a = 2 + Math.floor(rng() * 10);
    const b = 2 + Math.floor(rng() * 10);
    const c = 2 + Math.floor(rng() * 10);
    const d = 2 + Math.floor(rng() * 10);
    const peak = a + 3 * b + 3 * c + d;

    if (tierNum === 5) {
      // Master: reverse-solve missing base number d from peak!
      const knownPart = a + 3 * b + 3 * c;
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Math',
        difficulty,
        question: `Master Pyramid! Find the missing base "?" when the peak is ${peak}!`,
        interactionType: 'number_entry',
        objects: [],
        hint: `Row 2 sums are ${a + b}, ${b + c}, and (${c}+?). Peak = ${a} + 3×${b} + 3×${c} + ? = ${knownPart} + ?`,
        answerExplanation: `${peak} − ${knownPart} = ${d}!`,
        successResponse: `${d}! Master-tier deduction!`,
        failureResponse: 'Work backward from the peak using the middle sums!',
        rewardAmount,
        config: {
          correctNumber: d,
          diagram: 'number_pyramid',
          diagramData: { bottom4: [a, b, c, '?'], topValue: peak },
        },
      };
    }

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Math',
      difficulty,
      question: `4-Row Pyramid! Calculate the peak value at the very top!`,
      interactionType: 'number_entry',
      objects: [],
      hint: `Row 2: ${a + b}, ${b + c}, ${c + d}. Row 3: ${a + 2 * b + c}, ${b + 2 * c + d}.`,
      answerExplanation: `Row 3 sum = (${a + 2 * b + c}) + (${b + 2 * c + d}) = ${peak}!`,
      successResponse: `${peak}! 4-tier pyramid conquered.`,
      failureResponse: 'Build each row by adding the two blocks directly underneath!',
      rewardAmount,
      config: {
        correctNumber: peak,
        diagram: 'number_pyramid',
        diagramData: { bottom4: [a, b, c, d] },
      },
    };
  }

  // 1: Progressive Sequences (from linear to quadratic/accelerating/multiplicative)
  if (templateIndex === 1) {
    if (tierNum <= 2) {
      const start = 3 + Math.floor(rng() * 15);
      const step = 4 + Math.floor(rng() * 11);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const ans = start + step * 4;
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Pattern',
        difficulty,
        question: `What number replaces "?" in: ${seq.join(', ')}, ?`,
        interactionType: 'number_entry',
        objects: [],
        hint: `Each step adds +${step}.`,
        answerExplanation: `${seq[3]} + ${step} = ${ans}.`,
        successResponse: `${ans}! Pattern cracked.`,
        failureResponse: 'Check the constant jump between numbers!',
        rewardAmount,
        config: {
          correctNumber: ans,
          diagram: 'pattern_grid',
          diagramData: { sequence: [...seq.map(String), '?'] },
        },
      };
    }

    if (tierNum === 3) {
      // Accelerating steps: +d, +2d, +3d, +4d
      const start = 2 + Math.floor(rng() * 9);
      const d = 2 + Math.floor(rng() * 4);
      const s1 = start + d;
      const s2 = s1 + 2 * d;
      const s3 = s2 + 3 * d;
      const ans = s3 + 4 * d;
      const seq = [start, s1, s2, s3];
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Pattern',
        difficulty,
        question: `Spot the growing jumps! What replaces "?" in: ${seq.join(', ')}, ?`,
        interactionType: 'number_entry',
        objects: [],
        hint: `The differences grow each time: +${d}, +${2 * d}, +${3 * d}, so next is +${4 * d}!`,
        answerExplanation: `${s3} + ${4 * d} = ${ans}.`,
        successResponse: `${ans}! Growing-difference sequence solved.`,
        failureResponse: 'Look at how the GAP between numbers increases each step!',
        rewardAmount,
        config: {
          correctNumber: ans,
          diagram: 'pattern_grid',
          diagramData: { sequence: [...seq.map(String), '?'] },
        },
      };
    }

    // Tier 4 & 5: Compound rule (×2 + k) or (×2 - k)
    const start = 2 + Math.floor(rng() * 5);
    const k = 1 + Math.floor(rng() * 4);
    const sign = rng() > 0.5 ? 1 : -1;
    const s1 = start * 2 + sign * k;
    const s2 = s1 * 2 + sign * k;
    const s3 = s2 * 2 + sign * k;
    const ans = s3 * 2 + sign * k;
    const seq = [start, s1, s2, s3];
    const ruleTxt = sign > 0 ? `×2 + ${k}` : `×2 − ${k}`;
    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Pattern',
      difficulty,
      question: `Master Sequence! Find "?" in: ${seq.join(', ')}, ?`,
      interactionType: 'number_entry',
      objects: [],
      hint: `Each term doubles and adjusts: try (${ruleTxt})!`,
      answerExplanation: `${s3} × 2 ${sign > 0 ? `+ ${k}` : `− ${k}`} = ${ans}.`,
      successResponse: `${ans}! Brilliant compound pattern recognition.`,
      failureResponse: 'Try doubling each number and checking the remainder!',
      rewardAmount,
      config: {
        correctNumber: ans,
        diagram: 'pattern_grid',
        diagramData: { sequence: [...seq.map(String), '?'] },
      },
    };
  }

  // 2: Clock Setting (scales from exact times to time-travel addition/subtraction!)
  if (templateIndex === 2) {
    const startH = 1 + Math.floor(rng() * 12);
    const minuteOpts = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
    const startM = minuteOpts[Math.floor(rng() * minuteOpts.length)];
    const startMinStr = String(startM).padStart(2, '0');

    if (tierNum <= 2) {
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Everyday',
        difficulty,
        question: `Set the notebook clock to exactly ${startH}:${startMinStr}!`,
        interactionType: 'toggle_switch',
        objects: [],
        hint: `Set hour to ${startH} and minute to ${startMinStr}.`,
        answerExplanation: `Target time is ${startH}:${startMinStr}.`,
        successResponse: 'Right on schedule!',
        failureResponse: `Adjust the hands to ${startH}:${startMinStr}!`,
        rewardAmount,
        config: {
          toggleMode: 'clock',
          initialTime: { hour: (startH % 12) + 1, minute: (startM + 15) % 60 },
          targetTime: { hour: startH, minute: startM },
        },
      };
    }

    // Tier 3..5: Time offset riddles (+ or - hours & minutes!)
    const addH = 1 + Math.floor(rng() * 3);
    const addM = [15, 25, 35, 40, 45][Math.floor(rng() * 5)];
    const isBefore = tierNum >= 4 && rng() > 0.45;
    const totalStart = (startH % 12) * 60 + startM;
    const delta = addH * 60 + addM;
    const totalTarget = ((isBefore ? totalStart - delta : totalStart + delta) + 720 * 4) % 720;
    const targetH = Math.floor(totalTarget / 60) === 0 ? 12 : Math.floor(totalTarget / 60);
    const targetM = totalTarget % 60;
    const targetStr = `${targetH}:${String(targetM).padStart(2, '0')}`;

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Everyday',
      difficulty,
      question: `Set the clock to ${addH}h ${addM}m ${isBefore ? 'BEFORE' : 'AFTER'} ${startH}:${startMinStr}!`,
      interactionType: 'toggle_switch',
      objects: [],
      hint: `Calculate ${startH}:${startMinStr} ${isBefore ? '−' : '+'} ${addH}h ${addM}m carefully.`,
      answerExplanation: `The resulting time is ${targetStr}.`,
      successResponse: `${targetStr}! Time-travel math nailed.`,
      failureResponse: `Check hours and minutes when moving ${isBefore ? 'backward' : 'forward'}!`,
      rewardAmount,
      config: {
        toggleMode: 'clock',
        initialTime: { hour: startH, minute: startM },
        targetTime: { hour: targetH, minute: targetM },
      },
    };
  }

  // 3: Switch Board (4 switches in Tier 2, 6 switches with logical rules in Tier 3-5!)
  if (templateIndex === 3) {
    if (tierNum <= 2) {
      const a = rng() > 0.4;
      const b = rng() > 0.5;
      const c = rng() > 0.4;
      const d = !a || rng() > 0.5;
      const onList = ['A', 'B', 'C', 'D'].filter((k) => ({ A: a, B: b, C: c, D: d }[k]));
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Logic',
        difficulty,
        question: `Turn ON only switches: ${onList.join(', ')} (keep others OFF)!`,
        interactionType: 'toggle_switch',
        objects: [],
        hint: `Active switches: ${onList.join(', ')}.`,
        answerExplanation: `Set ${onList.join(', ')} ON and all others OFF.`,
        successResponse: 'Circuit aligned!',
        failureResponse: `Check which switches should be ON: ${onList.join(', ')}.`,
        rewardAmount,
        config: {
          toggleMode: 'switches',
          targetSwitches: { A: a, B: b, C: c, D: d },
        },
      };
    }

    // 6-switch logic clues (A..F)
    const rulePick = Math.floor(rng() * 4);
    let targetSwitches: Record<string, boolean>;
    let q: string;
    let hint: string;

    if (rulePick === 0) {
      targetSwitches = { A: true, B: false, C: false, D: false, E: true, F: false };
      q = 'Logic Circuit: Turn ON ONLY the vowels (A–F)!';
      hint = 'Among A, B, C, D, E, F, only A and E are vowels.';
    } else if (rulePick === 1) {
      targetSwitches = { A: false, B: true, C: true, D: false, E: true, F: false };
      q = 'Logic Circuit: Positions 1=A, 2=B... Turn ON ONLY prime-numbered switches!';
      hint = '2 (B), 3 (C), and 5 (E) are prime numbers! (1 is NOT prime.)';
    } else if (rulePick === 2) {
      targetSwitches = { A: true, B: false, C: true, D: false, E: true, F: false };
      q = 'Logic Circuit: Turn ON A, then alternate OFF/ON all the way to F!';
      hint = 'A=ON, B=OFF, C=ON, D=OFF, E=ON, F=OFF.';
    } else {
      targetSwitches = { A: false, B: true, C: false, D: true, E: false, F: true };
      q = 'Logic Circuit: Turn ON every even-numbered switch (B=2, D=4, F=6)!';
      hint = 'Even positions are B, D, and F.';
    }

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Logic',
      difficulty,
      question: q,
      interactionType: 'toggle_switch',
      objects: [],
      hint,
      answerExplanation: hint,
      successResponse: '6-switch logic circuit solved!',
      failureResponse: hint,
      rewardAmount,
      config: {
        toggleMode: 'switches',
        targetSwitches,
      },
    };
  }

  // 4: Counting Visual Items (scales with decoys & higher counts in Tier 3-5!)
  if (templateIndex === 4) {
    const targetPool: ArtKind[] = ['star', 'apple', 'cookie', 'butterfly', 'mushroom', 'coin'];
    const targetArt = targetPool[level % targetPool.length];
    const decoyArt = targetPool[(level + 2) % targetPool.length];
    const artNames: Record<string, string> = {
      star: 'STARS',
      apple: 'APPLES',
      cookie: 'COOKIES',
      butterfly: 'BUTTERFLIES',
      mushroom: 'MUSHROOMS',
      coin: 'COINS',
    };

    const targetCount = tierNum <= 2 ? 5 + Math.floor(rng() * 5) : 7 + Math.floor(rng() * 6); // up to 12 targets
    const decoyCount = tierNum <= 2 ? 0 : 3 + Math.floor(rng() * 4); // up to 6 decoys!

    const allItems: { art: ArtKind }[] = [
      ...Array.from({ length: targetCount }, () => ({ art: targetArt })),
      ...Array.from({ length: decoyCount }, () => ({ art: decoyArt })),
    ].sort(() => rng() - 0.5);

    const cols = 4;
    const objects = allItems.map((it, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      return {
        id: `cnt_${i}`,
        art: it.art,
        x: 16 + col * 22 + Math.round((rng() - 0.5) * 6),
        y: 20 + row * 20 + Math.round((rng() - 0.5) * 5),
        scale: decoyCount > 0 ? 0.68 : 0.82,
        rotation: Math.round((rng() - 0.5) * 38),
      };
    });

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Counting',
      difficulty,
      question:
        decoyCount > 0
          ? `Count ONLY the ${artNames[targetArt]}—ignore the ${artNames[decoyArt]}!`
          : `Count every ${artNames[targetArt].toLowerCase()} on the page!`,
      interactionType: 'counting',
      objects,
      hint: `Scan row by row and count only ${artNames[targetArt].toLowerCase()}.`,
      answerExplanation: `There are exactly ${targetCount} ${artNames[targetArt].toLowerCase()}.`,
      successResponse: `${targetCount}! Eagle-eyed counting.`,
      failureResponse: `Make sure not to count the ${artNames[decoyArt].toLowerCase()}!`,
      rewardAmount,
      config: { correctNumber: targetCount, initialCount: 0 },
    };
  }

  // 5: Harder Arithmetic & Matchstick Equations
  if (templateIndex === 5) {
    if (tierNum <= 2) {
      const x = 4 + Math.floor(rng() * 8);
      const y = 3 + Math.floor(rng() * 8);
      const sum = x + y;
      const wrong = x + 1;
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Math',
        difficulty,
        question: `Fix this equation: ${wrong} + ${y} = ${sum}`,
        interactionType: 'matchstick_equation',
        objects: [],
        hint: `What + ${y} equals ${sum}?`,
        answerExplanation: `${x} + ${y} = ${sum} is true!`,
        successResponse: 'Equation balanced!',
        failureResponse: 'Check each option carefully!',
        rewardAmount,
        config: {
          equationDisplay: `${wrong} + ${y} = ${sum}`,
          equationOptions: [
            { id: 'ok', label: `${x} + ${y} = ${sum}`, isCorrect: true },
            { id: 'w1', label: `${x + 2} + ${y} = ${sum}`, isCorrect: false },
            { id: 'w2', label: `${wrong} − ${y} = ${sum}`, isCorrect: false },
            { id: 'w3', label: `${x} + ${y + 1} = ${sum}`, isCorrect: false },
          ].sort(() => rng() - 0.5),
        },
      };
    }

    // Tier 3..5: PEMDAS multi-op equations!
    const a = 3 + Math.floor(rng() * 6);
    const b = 2 + Math.floor(rng() * 6);
    const c = 4 + Math.floor(rng() * 9);
    const ans = a * b + c;
    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Math',
      difficulty,
      question: `Which equation is mathematically TRUE?`,
      interactionType: 'matchstick_equation',
      objects: [],
      hint: `Remember PEMDAS: multiply ${a} × ${b} BEFORE adding ${c}!`,
      answerExplanation: `${c} + ${a} × ${b} = ${c} + ${a * b} = ${ans}!`,
      successResponse: 'Order-of-operations master!',
      failureResponse: 'Multiply before adding or subtracting!',
      rewardAmount,
      config: {
        equationDisplay: `${c} + ${a} × ${b} = ?`,
        equationOptions: [
          { id: 'ok', label: `${c} + ${a} × ${b} = ${ans}`, isCorrect: true },
          { id: 'w1', label: `${c} + ${a} × ${b} = ${(c + a) * b}`, isCorrect: false },
          { id: 'w2', label: `${c} + ${a} × ${b} = ${ans + 2}`, isCorrect: false },
          { id: 'w3', label: `${c} + ${a} × ${b} = ${ans - b}`, isCorrect: false },
        ].sort(() => rng() - 0.5),
      },
    };
  }

  // 6: Observation (scales from 5 items to 8 dense items or 5 hidden objects!)
  if (templateIndex === 6) {
    if (tierNum >= 4) {
      // 5 hidden stars/coins tucked across 5 busy scenery props
      const targetArt: ArtKind = rng() > 0.5 ? 'star' : 'diamond';
      const objects = [
        { id: 'p1', art: 'tree' as ArtKind, x: 20, y: 34, scale: 1.35, zIndex: 2 },
        { id: 'p2', art: 'cloud' as ArtKind, x: 76, y: 26, scale: 1.3, zIndex: 2 },
        { id: 'p3', art: 'house' as ArtKind, x: 50, y: 52, scale: 1.35, zIndex: 2 },
        { id: 'p4', art: 'rock' as ArtKind, x: 24, y: 74, scale: 1.3, zIndex: 2 },
        { id: 'p5', art: 'mushroom' as ArtKind, x: 78, y: 74, scale: 1.25, zIndex: 2 },
        { id: 'h1', art: targetArt, x: 20, y: 28, scale: 0.38, clickable: true, zIndex: 3 },
        { id: 'h2', art: targetArt, x: 80, y: 24, scale: 0.38, clickable: true, zIndex: 3 },
        { id: 'h3', art: targetArt, x: 50, y: 42, scale: 0.38, clickable: true, zIndex: 3 },
        { id: 'h4', art: targetArt, x: 26, y: 72, scale: 0.38, clickable: true, zIndex: 3 },
        { id: 'h5', art: targetArt, x: 78, y: 69, scale: 0.38, clickable: true, zIndex: 3 },
      ];
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Observation',
        difficulty,
        question: `Find all 5 tiny hidden ${targetArt === 'star' ? 'stars' : 'diamonds'}!`,
        interactionType: 'hidden_object',
        objects,
        hint: 'Check each of the 5 scenery objects closely—one tiny treasure sits on each!',
        answerExplanation: 'One hidden item is tucked onto the tree, cloud, house, rock, and mushroom.',
        successResponse: 'Sharpest eyes in the notebook!',
        failureResponse: 'Inspect every prop carefully!',
        rewardAmount,
        config: { targetIds: ['h1', 'h2', 'h3', 'h4', 'h5'] },
      };
    }

    const oddSpec = ODD_ITEMS[level % ODD_ITEMS.length];
    const count = tierNum >= 3 ? 8 : 5;
    const oddIdx = Math.floor(rng() * count);
    const coords =
      count === 8
        ? [
            [18, 30], [40, 30], [62, 30], [84, 30],
            [18, 70], [40, 70], [62, 70], [84, 70],
          ]
        : [
            [24, 36], [52, 36], [78, 36], [36, 72], [66, 72],
          ];

    const objects = coords.map(([x, y], idx) => ({
      id: `odd_${idx}`,
      art: oddSpec.art,
      x,
      y,
      scale: count === 8 ? 0.85 : 1.05,
      clickable: true,
      variant: idx === oddIdx ? 'odd' : undefined,
    }));

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Observation',
      difficulty,
      question: `Spot the ONE odd ${oddSpec.name} among ${count}!`,
      interactionType: 'tap_choice',
      objects,
      hint: oddSpec.hint,
      answerExplanation: `One ${oddSpec.name} has a subtle difference!`,
      successResponse: 'Hawk-eyed observation!',
      failureResponse: oddSpec.hint,
      rewardAmount,
      config: { correctIds: [`odd_${oddIdx}`] },
    };
  }

  // 7: Drag & Drop (adds obstacle + decoys in Tier 3-5!)
  if (templateIndex === 7) {
    const pair = DRAG_PAIRS[level % DRAG_PAIRS.length];
    const useObstacle = tierNum >= 3;
    const objects = [
      { id: 'target', art: pair.target, x: 26, y: 58, scale: 1.25, zIndex: 2 },
      { id: 'drag', art: pair.drag, x: 78, y: 34, scale: 1.05, draggable: true, zIndex: 4 },
      ...(useObstacle
        ? [
            { id: 'obs', art: pair.obstacle, x: 26, y: 58, scale: 1.3, draggable: true, zIndex: 5 },
            { id: 'dec1', art: pair.decoys[0], x: 78, y: 74, scale: 1.0, draggable: true, zIndex: 3 },
            { id: 'dec2', art: pair.decoys[1], x: 52, y: 74, scale: 1.0, draggable: true, zIndex: 3 },
          ]
        : []),
    ];

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Manipulation',
      difficulty,
      question: useObstacle ? `Clear the path and: ${pair.q}` : pair.q,
      interactionType: 'drag_drop',
      objects,
      hint: pair.hint,
      answerExplanation: pair.hint,
      successResponse: pair.ok,
      failureResponse: pair.hint,
      rewardAmount,
      config: {
        dragGoal: {
          dragId: 'drag',
          targetId: 'target',
          radius: 22,
          obstacleId: useObstacle ? 'obs' : undefined,
        },
      },
    };
  }

  // 8: Sequence Ordering (4 items in Tier 2, 6 items in Tier 3-5!)
  if (templateIndex === 8) {
    const seqSet = SEQUENCE_SETS[level % SEQUENCE_SETS.length];
    const itemsToUse = tierNum <= 2 ? seqSet.items.slice(0, 4) : seqSet.items;
    const positions =
      itemsToUse.length === 4
        ? [
            [26, 36], [74, 36], [26, 70], [74, 70],
          ]
        : [
            [22, 32], [50, 32], [78, 32],
            [22, 72], [50, 72], [78, 72],
          ];
    const shuffled = [...itemsToUse].sort(() => rng() - 0.5);
    const objects = shuffled.map((item, idx) => ({
      id: item.id,
      art: item.art,
      label: item.label || undefined,
      text: item.text,
      x: positions[idx][0],
      y: positions[idx][1],
      scale: itemsToUse.length > 4 ? 0.88 : 1.0,
      clickable: true,
    }));

    return {
      id: `${idPrefix}_${level}`,
      level,
      category,
      difficulty,
      question: seqSet.q,
      interactionType: 'sequence',
      objects,
      hint: seqSet.hint,
      answerExplanation: seqSet.hint,
      successResponse: 'Perfect ordering!',
      failureResponse: seqSet.hint,
      rewardAmount,
      config: { correctOrder: itemsToUse.map((i) => i.id) },
    };
  }

  // 9: Balance Scale Logic (single ratio in Tier 2, two-step chained ratio in Tier 3-5!)
  if (templateIndex === 9) {
    if (tierNum <= 2) {
      const mult = 3 + Math.floor(rng() * 5);
      const perUnit = 4 + Math.floor(rng() * 5);
      const total = mult * perUnit;
      return {
        id: `${idPrefix}_${level}`,
        level,
        category: 'Math',
        difficulty,
        question: `On this scale, 1 Melon = ${perUnit} Apples. How many apples balance ${mult} Melons?`,
        interactionType: 'number_entry',
        objects: [],
        hint: `Multiply ${perUnit} × ${mult}!`,
        answerExplanation: `${mult} × ${perUnit} = ${total} apples.`,
        successResponse: `${total} apples! Perfectly balanced.`,
        failureResponse: `Multiply ${perUnit} by ${mult}!`,
        rewardAmount,
        config: {
          correctNumber: total,
          diagram: 'balance_scale',
          diagramData: { left: '1 Melon', right: `${perUnit} Apples` },
        },
      };
    }

    // Chained 2-step ratio: 2 Melons = 2*A Apples; 1 Apple = C Cherries; how many Cherries = M Melons?
    const applesPerMelon = 2 + Math.floor(rng() * 4);
    const cherriesPerApple = 2 + Math.floor(rng() * 4);
    const melonsAsked = 2 + Math.floor(rng() * 3);
    const totalCherries = melonsAsked * applesPerMelon * cherriesPerApple;

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Math',
      difficulty,
      question: `2 Melons = ${2 * applesPerMelon} Apples, and 1 Apple = ${cherriesPerApple} Cherries. How many Cherries equal ${melonsAsked} Melons?`,
      interactionType: 'number_entry',
      objects: [],
      hint: `First find 1 Melon = ${applesPerMelon} Apples. Multiply ${melonsAsked} × ${applesPerMelon} × ${cherriesPerApple}!`,
      answerExplanation: `${melonsAsked} Melons = ${melonsAsked * applesPerMelon} Apples = ${totalCherries} Cherries!`,
      successResponse: `${totalCherries} cherries! Multi-step ratio solved.`,
      failureResponse: 'Convert Melons → Apples first, then Apples → Cherries!',
      rewardAmount,
      config: {
        correctNumber: totalCherries,
        diagram: 'balance_scale',
        diagramData: {
          left: `2 Melons = ${2 * applesPerMelon} Apples`,
          right: `1 Apple = ${cherriesPerApple} Cherries`,
        },
      },
    };
  }

  // 10: Missing Operator Puzzle (+, −, ×, ÷)
  if (templateIndex === 10) {
    const opType = Math.floor(rng() * 4);
    let a = 6;
    let b = 3;
    let result = 9;
    let sym = '+';
    if (opType === 0) {
      a = 5 + Math.floor(rng() * 14);
      b = 3 + Math.floor(rng() * 12);
      result = a + b;
      sym = '+';
    } else if (opType === 1) {
      b = 3 + Math.floor(rng() * 10);
      result = 4 + Math.floor(rng() * 12);
      a = b + result;
      sym = '−';
    } else if (opType === 2) {
      a = 3 + Math.floor(rng() * 8);
      b = 2 + Math.floor(rng() * 8);
      result = a * b;
      sym = '×';
    } else {
      b = 2 + Math.floor(rng() * 7);
      result = 2 + Math.floor(rng() * 9);
      a = b * result;
      sym = '÷';
    }

    const allOps = [
      { id: 'op_add', sym: '+' },
      { id: 'op_sub', sym: '−' },
      { id: 'op_mul', sym: '×' },
      { id: 'op_div', sym: '÷' },
    ];
    const options = allOps
      .map((o) => ({
        id: o.id,
        label: `${a} ${o.sym} ${b} = ${result}`,
        isCorrect: o.sym === sym,
      }))
      .sort(() => rng() - 0.5);

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Math',
      difficulty,
      question: `Which symbol completes: ${a}  ?  ${b} = ${result}`,
      interactionType: 'matchstick_equation',
      objects: [],
      hint: `Test +, −, ×, and ÷ between ${a} and ${b}!`,
      answerExplanation: `${a} ${sym} ${b} = ${result}.`,
      successResponse: `Symbol "${sym}" locked in!`,
      failureResponse: 'Check each operation carefully!',
      rewardAmount,
      config: {
        equationDisplay: `${a} ? ${b} = ${result}`,
        equationOptions: options,
      },
    };
  }

  // 11: Mirror Clock Spatial Reflection
  if (templateIndex === 11) {
    const shownHour = 1 + Math.floor(rng() * 11);
    const shownMinute = rng() > 0.5 ? 0 : 30;
    const totalShown = (shownHour % 12) * 60 + shownMinute;
    const mirroredTotal = (720 - totalShown) % 720;
    const targetHour = Math.floor(mirroredTotal / 60) === 0 ? 12 : Math.floor(mirroredTotal / 60);
    const targetMinute = mirroredTotal % 60;
    const shownStr = `${shownHour}:${String(shownMinute).padStart(2, '0')}`;
    const targetStr = `${targetHour}:${String(targetMinute).padStart(2, '0')}`;

    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Spatial',
      difficulty,
      question: `A clock reads ${shownStr} in a mirror. What is the REAL time?`,
      interactionType: 'toggle_switch',
      objects: [],
      hint: `Subtract ${shownStr} from 12:00 to mirror the hands left-to-right!`,
      answerExplanation: `12:00 − ${shownStr} = ${targetStr}.`,
      successResponse: `${targetStr}! Mirror vision sharp.`,
      failureResponse: 'Flip the clock hands horizontally across the 12–6 line!',
      rewardAmount,
      config: {
        toggleMode: 'clock',
        diagram: 'mirror_clock',
        diagramData: { shownHour, shownMinute },
        initialTime: { hour: shownHour, minute: shownMinute },
        targetTime: { hour: targetHour, minute: targetMinute },
      },
    };
  }

  // 12: Color-Word Stroop Lateral Trick
  if (templateIndex === 12) {
    const palette = [
      { word: 'BLUE', hex: '#3B82F6' },
      { word: 'RED', hex: '#EF4444' },
      { word: 'GREEN', hex: '#10B981' },
      { word: 'GOLD', hex: '#F59E0B' },
      { word: 'PURPLE', hex: '#A855F7' },
    ];
    const target = palette[Math.floor(rng() * palette.length)];
    const decoys = palette.filter((p) => p.word !== target.word);
    const coords = [
      [28, 38],
      [72, 38],
      [28, 72],
      [72, 72],
    ];
    return {
      id: `${idPrefix}_${level}`,
      level,
      category: 'Lateral',
      difficulty,
      question: `Tap the word ${target.word}!`,
      interactionType: 'lateral_canvas',
      objects: decoys.map((d, i) => ({
        id: `sw_${i}`,
        art: 'word_tile' as ArtKind,
        text: d.word,
        color: target.hex,
        x: coords[i][0],
        y: coords[i][1],
        scale: 1.15,
        clickable: true,
      })),
      hint: `None of the tiles spell ${target.word}! Look inside the question banner at the top.`,
      answerExplanation: `Tap the word "${target.word}" directly inside the question!`,
      successResponse: 'Sharp lateral thinker!',
      failureResponse: `Read every tile carefully—does any tile say ${target.word}?`,
      rewardAmount,
      config: { lateralMode: 'tap_word_in_question', lateralTargetWord: target.word },
    };
  }

  // 13: Creature Legs Mix (with 0-leg fish trap & 8-leg spider!)
  const pool: { art: ArtKind; label: string; legs: number }[] = [
    { art: 'spider', label: 'Spider', legs: 8 },
    { art: 'ant', label: 'Ant', legs: 6 },
    { art: 'bee', label: 'Bee', legs: 6 },
    { art: 'cat', label: 'Cat', legs: 4 },
    { art: 'dog', label: 'Dog', legs: 4 },
    { art: 'bird', label: 'Bird', legs: 2 },
    { art: 'fish', label: 'Fish', legs: 0 },
  ];
  const pickCount = tierNum >= 4 ? 4 : 3;
  const chosen = [...pool].sort(() => rng() - 0.5).slice(0, pickCount);
  const totalLegs = chosen.reduce((s, c) => s + c.legs, 0);
  const coords =
    pickCount === 4
      ? [
          [26, 36],
          [74, 36],
          [26, 70],
          [74, 70],
        ]
      : [
          [22, 50],
          [50, 50],
          [78, 50],
        ];
  return {
    id: `${idPrefix}_${level}`,
    level,
    category: 'Counting',
    difficulty,
    question: `How many legs do all these creatures have altogether?`,
    interactionType: 'counting',
    objects: chosen.map((c, idx) => ({
      id: `leg_${idx}`,
      art: c.art,
      label: c.label,
      x: coords[idx][0],
      y: coords[idx][1],
      scale: pickCount === 4 ? 0.96 : 1.04,
    })),
    hint: `Legs: ${chosen.map((c) => `${c.label} (${c.legs})`).join(' + ')}.`,
    answerExplanation: `${chosen.map((c) => c.legs).join(' + ')} = ${totalLegs} legs!`,
    successResponse: `${totalLegs} legs counted accurately!`,
    failureResponse: 'Watch out: spiders have 8, insects 6, birds 2, and fish 0!',
    rewardAmount,
    config: { correctNumber: totalLegs, initialCount: 0 },
  };
}
