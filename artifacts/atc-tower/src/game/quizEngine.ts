import { ORDER_CATEGORIES, getCategory } from "./categories";
import { newCallsign, randomTemplate } from "./quizBank";
import type { Difficulty, DifficultyConfig, QuizQuestion } from "./types";

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: "Easy",
    tagline: "Clear transmissions, generous time, obviously different choices.",
    quizOptionCount: 4,
    quizTimeLimitSeconds: null,
    quizConfusableCount: 0,
    quizNoisyChance: 0,
    quizStackedChance: 0,
    controllerOptionCount: 3,
    controllerLives: 5,
    controllerTimeLimitSeconds: null,
    scoreMultiplier: 1,
  },
  medium: {
    label: "Medium",
    tagline: "A timer starts, and one answer choice is designed to trip you up.",
    quizOptionCount: 4,
    quizTimeLimitSeconds: 20,
    quizConfusableCount: 1,
    quizNoisyChance: 0.15,
    quizStackedChance: 0,
    controllerOptionCount: 3,
    controllerLives: 4,
    controllerTimeLimitSeconds: 25,
    scoreMultiplier: 1.5,
  },
  hard: {
    label: "Hard",
    tagline: "Clipped radio calls, a tight clock, and multiple similar choices.",
    quizOptionCount: 5,
    quizTimeLimitSeconds: 12,
    quizConfusableCount: 2,
    quizNoisyChance: 0.45,
    quizStackedChance: 0.25,
    controllerOptionCount: 4,
    controllerLives: 3,
    controllerTimeLimitSeconds: 15,
    scoreMultiplier: 2,
  },
  nightmare: {
    label: "Nightmare",
    tagline: "Garbled static, stacked instructions, a brutal clock, near-identical choices.",
    quizOptionCount: 6,
    quizTimeLimitSeconds: 7,
    quizConfusableCount: 3,
    quizNoisyChance: 0.85,
    quizStackedChance: 0.5,
    controllerOptionCount: 4,
    controllerLives: 2,
    controllerTimeLimitSeconds: 8,
    scoreMultiplier: 3,
  },
};

const FILLER_LINES = [
  "Ground, Cessna 421 Foxtrot, ready to copy clearance.",
  "Tower, be advised, birds on the approach end.",
  "Approach, Southwest 88, checking in, 11 thousand.",
  "Center, request higher when able.",
  "Ground, request progressive taxi, unfamiliar with the field.",
];

function pickOptionIds(correctId: string, count: number, confusableCount: number): string[] {
  const correct = getCategory(correctId);
  const pool = new Set<string>([correctId]);

  const confusablePool = correct.confusableWith.slice();
  shuffle(confusablePool);
  for (const id of confusablePool) {
    if (pool.size - 1 >= confusableCount) break;
    pool.add(id);
  }

  const remaining = ORDER_CATEGORIES.map((c) => c.id).filter((id) => !pool.has(id));
  shuffle(remaining);
  for (const id of remaining) {
    if (pool.size >= count) break;
    pool.add(id);
  }

  const arr = Array.from(pool);
  shuffle(arr);
  return arr;
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let questionCounter = 0;

export function generateQuizQuestion(difficulty: Difficulty): QuizQuestion {
  const config = DIFFICULTY_CONFIG[difficulty];
  const categoryIds = ORDER_CATEGORIES.map((c) => c.id);
  const correctCategoryId = categoryIds[Math.floor(Math.random() * categoryIds.length)];
  const template = randomTemplate(correctCategoryId);
  const callsign = newCallsign();
  const useNoisy = Math.random() < config.quizNoisyChance;
  const targetLine = useNoisy ? template.noisy(callsign) : template.clean(callsign);

  const transcriptLines: string[] = [];
  const stacked = Math.random() < config.quizStackedChance;
  if (stacked) {
    transcriptLines.push(FILLER_LINES[Math.floor(Math.random() * FILLER_LINES.length)]);
  }
  transcriptLines.push(targetLine);

  const optionCategoryIds = pickOptionIds(
    correctCategoryId,
    config.quizOptionCount,
    config.quizConfusableCount,
  );

  questionCounter += 1;

  return {
    id: `q-${Date.now()}-${questionCounter}`,
    difficulty,
    transcriptLines,
    callsign,
    correctCategoryId,
    optionCategoryIds,
    timeLimitSeconds: config.quizTimeLimitSeconds,
    explanation: template.explanation,
  };
}

export function scoreForAnswer(
  difficulty: Difficulty,
  correct: boolean,
  msRemaining: number,
  timeLimitSeconds: number | null,
): number {
  if (!correct) return 0;
  const config = DIFFICULTY_CONFIG[difficulty];
  const base = 100 * config.scoreMultiplier;
  if (!timeLimitSeconds) return Math.round(base);
  const speedBonus = Math.max(0, (msRemaining / (timeLimitSeconds * 1000)) * 50 * config.scoreMultiplier);
  return Math.round(base + speedBonus);
}
