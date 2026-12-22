export type ScreenType = 'HOME' | 'LEVELS' | 'DAILY' | 'GAME' | 'REWARD' | 'SHOP' | 'RATE';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de';

export type PaperTheme = 'cream' | 'grid' | 'blueprint' | 'night';

export interface SolveMeta {
  mistakes: number;
  usedHint: boolean;
  usedReveal: boolean;
  durationMs: number;
}

export interface RetentionData {
  paperTheme: PaperTheme;
  currentStreak: number;
  bestStreak: number;
  /** YYYY-MM-DD local calendar day of last streak-qualifying solve */
  lastStreakDay: string | null;
  starsByLevel: Record<number, number>;
  bestTimeMsByLevel: Record<number, number>;
  firstTryLevels: number[];
  totalAttempts: number;
  totalMistakes: number;
  totalHintsUsed: number;
  totalSolves: number;
  firstTrySolves: number;
  fastestSolveMs: number | null;
  dailySolvesCount: number;
  themesTried: PaperTheme[];
  claimedBadges: string[];
}

export type PuzzleCategory =
  | 'Logic'
  | 'Observation'
  | 'Counting'
  | 'Math'
  | 'Lateral'
  | 'Manipulation'
  | 'Pattern'
  | 'Spatial'
  | 'Everyday'
  | 'Visual'
  | 'DragDrop'
  | 'Matchstick'
  | 'Toggle'
  | 'Sequence'
  | 'Milestone'
  | 'Hidden';

export type InteractionType =
  | 'tap_choice'
  | 'drag_drop'
  | 'multi_step'
  | 'counting'
  | 'number_entry'
  | 'sequence'
  | 'hidden_object'
  | 'toggle_switch'
  | 'matchstick_equation'
  | 'lateral_canvas';

export type ArtKind =
  | 'elephant'
  | 'lion'
  | 'mouse'
  | 'zebra'
  | 'sloth'
  | 'giraffe'
  | 'ant'
  | 'whale'
  | 'cat'
  | 'dog'
  | 'rabbit'
  | 'turtle'
  | 'bird'
  | 'fish'
  | 'owl'
  | 'frog'
  | 'flower_wilted'
  | 'flower_bloom'
  | 'sun'
  | 'cloud'
  | 'rain_cloud'
  | 'watering_can'
  | 'fridge'
  | 'pizza_slice'
  | 'pizza_whole'
  | 'racer'
  | 'trophy'
  | 'apple'
  | 'banana'
  | 'watermelon'
  | 'strawberry'
  | 'cherry'
  | 'orange'
  | 'lemon'
  | 'carrot'
  | 'bone'
  | 'cheese'
  | 'key'
  | 'lock'
  | 'chest'
  | 'egg'
  | 'chick'
  | 'candle'
  | 'bulb_on'
  | 'bulb_off'
  | 'clock'
  | 'scale'
  | 'cup_water'
  | 'cup_empty'
  | 'bottle'
  | 'ice_cube'
  | 'snowman'
  | 'fire'
  | 'umbrella'
  | 'hat'
  | 'glasses'
  | 'magnifying_glass'
  | 'book'
  | 'pencil'
  | 'scissors'
  | 'rock'
  | 'tree'
  | 'leaf'
  | 'mushroom'
  | 'star'
  | 'moon'
  | 'rocket'
  | 'car'
  | 'bus'
  | 'bike'
  | 'boat'
  | 'house'
  | 'door'
  | 'box'
  | 'gift'
  | 'balloon'
  | 'coin'
  | 'diamond'
  | 'crown'
  | 'shoe'
  | 'sock'
  | 'cake'
  | 'cookie'
  | 'donut'
  | 'milk'
  | 'coffee'
  | 'shape_circle'
  | 'shape_triangle'
  | 'shape_square'
  | 'shape_pentagon'
  | 'shape_hexagon'
  | 'shape_star'
  | 'arrow'
  | 'button_switch'
  | 'number_tile'
  | 'word_tile'
  | 'seed'
  | 'sprout'
  | 'bud'
  | 'butterfly'
  | 'spider'
  | 'bee'
  | 'feather'
  | 'hammer'
  | 'magnet'
  | 'battery'
  | 'mirror'
  | 'bell'
  | 'guitar'
  | 'football'
  | 'basketball'
  | 'pillow'
  | 'alarm_clock'
  | 'fireplace'
  | 'log'
  | 'match'
  | 'stool'
  | 'gate'
  | 'tap'
  | 'curtain'
  | 'bush'
  | 'bridge_plank'
  | 'diary'
  | 'photo'
  | 'bag'
  | 'lid'
  | 'fishing_line'
  | 'oxygen_tank'
  | 'robot'
  | 'phone'
  | 'cable'
  | 'ring'
  | 'penguin'
  | 'tv'
  | 'giant'
  | 'spaceship'
  | 'train'
  | 'brake_lever'
  | 'vase_piece'
  | 'rake'
  | 'suitcase'
  | 'passport'
  | 'bookshelf'
  | 'shelter'
  | 'jewellery_box'
  | 'footprint'
  | 'boy'
  | 'girl'
  | 'chef'
  | 'puzzle_piece'
  | 'picture_frame'
  | 'weight'
  | 'map_scroll'
  | 'painting'
  | 'safe_box'
  | 'plank_gap'
  | 'river'
  | 'bowl_water'
  | 'icing_clue'
  | 'duck_toy'
  | 'buoy';

export interface PuzzleObject {
  id: string;
  art: ArtKind;
  label?: string;
  /** Position in % of canvas (0..100) */
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  color?: string;
  draggable?: boolean;
  clickable?: boolean;
  zIndex?: number;
  hidden?: boolean;
  /** Optional text drawn inside tile/shape/word */
  text?: string;
  /** Visual variant e.g. 'open', 'cracked', 'flipped', 'striped', 'odd' */
  variant?: string;
}

export type DifficultyTier = 'Easy' | 'Medium' | 'Tricky' | 'Hard' | 'Master';

export interface PuzzleDefinition {
  id: string;
  level: number;
  category: PuzzleCategory;
  difficulty?: DifficultyTier;
  question: string;
  interactionType: InteractionType;
  objects: PuzzleObject[];
  /** Hint text unlocked with 10 lightbulbs */
  hint: string;
  /** Direct answer summary (only shown if player pays extra or after solving) */
  answerExplanation: string;
  successResponse: string;
  failureResponse: string;
  rewardAmount: number;
  /** Interaction-specific payload */
  config: {
    /** For tap_choice: id(s) that are valid */
    correctIds?: string[];
    /** For counting / number_entry */
    correctNumber?: number;
    /** Optional initial count for counting puzzles */
    initialCount?: number;
    /** For sequence: ordered object IDs */
    correctOrder?: string[];
    /** For hidden_object: set of IDs that must all be tapped */
    targetIds?: string[];
    /** For drag_drop: pairs of { dragId, targetId } or target zone */
    dragGoal?: {
      dragId: string;
      targetId: string;
      radius?: number;
      /** If true, dragging any dragId away from targetId by > threshold solves it */
      moveAway?: boolean;
      /** Optional obstacle that must be moved off target before dropping */
      obstacleId?: string;
      /** Optional second drag requirement */
      alsoDrag?: { dragId: string; targetId: string };
    };
    /** For multi_step puzzles */
    multiStepMode?:
      | 'fridge_elephant'
      | 'blossom_flower'
      | 'crack_egg'
      | 'uncover_object'
      | 'melt_ice_key'
      | 'light_all_candles'
      | 'feed_cat_fish'
      | 'open_chest_with_key'
      | 'fill_cup_magic'
      | 'wake_owl'
      | 'catch_butterfly'
      | 'pop_balloons_order'
      | 'combine_battery_bulb'
      | 'remove_rain_umbrella';
    /** For toggle_switch / clock / bulb puzzles */
    toggleMode?: 'switches' | 'clock' | 'colors' | 'pair_match';
    targetSwitches?: Record<string, boolean>;
    targetTime?: { hour: number; minute: number };
    initialTime?: { hour: number; minute: number };
    /** For matchstick_equation */
    equationDisplay?: string;
    equationOptions?: { id: string; label: string; isCorrect: boolean }[];
    /** For lateral_canvas */
    lateralMode?: 'tap_word_in_question' | 'drag_question_text' | 'rub_smudge' | 'tap_hud_bulb' | 'count_plus_hidden' | 'swap_positions';
    lateralTargetWord?: string;
    /** Optional custom scene caption */
    scenePrompt?: string;
    /** Optional visual diagram type */
    diagram?:
      | 'nested_triangles'
      | 'cube_stack'
      | 'balance_scale'
      | 'number_pyramid'
      | 'pattern_grid'
      | 'path_forks'
      | 'clock_face'
      | 'mirror_clock'
      | 'parking_spots'
      | 'venn_count';
    diagramData?: Record<string, unknown>;
  };
}

export interface CurrencyTransaction {
  id: string;
  label: string;
  amount: number; // positive = earned, negative = spent
  timestamp: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: LanguageCode;
}

export interface DailyStatus {
  completedDates: string[]; // ['day-1', 'day-2', ...]
  lastCompletedAt?: number | null;
  loginAt?: number | null;
}

export interface GameProgress {
  currentLevel: number;
  highestUnlockedLevel: number;
  completedLevels: number[];
  skippedLevels: number[];
  unlockedHints: string[]; // puzzle IDs where hint was paid
  revealedAnswers: string[]; // puzzle IDs where answer was revealed
  lightbulbs: number;
  transactions: CurrencyTransaction[];
  daily: DailyStatus;
  settings: GameSettings;
  rating: {
    stars: number;
    submittedAt: number | null;
  };
  shop?: {
    isVip: boolean;
    adsRemoved: boolean;
    claimedSocials: string[];
    claimedGrantBulbs?: number;
  };
}

export interface AdminGrantRecord {
  id: string;
  targetEmail: string;
  grantVip: boolean;
  grantAdsRemoved: boolean;
  bonusBulbs: number;
  grantedBy: string;
  updatedAtMs: number;
}

export interface PurchaseRequestRecord {
  id: string;
  ownerId: string;
  requesterEmail: string;
  requesterName: string;
  itemId: string;
  itemTitle: string;
  priceLabel: string;
  bulbs: number;
  unlockVip: boolean;
  removeAds: boolean;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy: string;
  createdAtMs: number;
}

export interface AppRatingRecord {
  id: string;
  ownerId: string;
  raterEmail: string;
  raterName: string;
  recipientEmail: string;
  stars: number;
  comment: string;
  createdAtMs: number;
}

export interface RefreshGrantsResult {
  anyGrant: boolean;
  vipApproved: boolean;
  adsRemovedApproved: boolean;
  newlyAddedBulbs: number;
}
