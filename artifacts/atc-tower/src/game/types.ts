// Core domain types for the ATC Tower Trainer game.
// This file has no React/UI dependencies -- pure game logic types.

export type Difficulty = "easy" | "medium" | "hard" | "nightmare";

export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "nightmare"];

export interface DifficultyConfig {
  label: string;
  tagline: string;
  quizOptionCount: number;
  quizTimeLimitSeconds: number | null; // null = untimed
  quizConfusableCount: number; // how many of the options come from confusable categories
  quizNoisyChance: number; // 0-1 chance a question uses the "noisy" transcript variant
  quizStackedChance: number; // 0-1 chance a question stacks two instructions in one transmission
  controllerOptionCount: number;
  controllerLives: number;
  controllerTimeLimitSeconds: number | null;
  scoreMultiplier: number;
}

export interface OrderCategory {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  /** Category ids that are commonly confused with this one -- used to pick harder distractors. */
  confusableWith: string[];
}

export interface QuizQuestion {
  id: string;
  difficulty: Difficulty;
  /** Lines of radio transcript to display, in order. The last line contains the target instruction. */
  transcriptLines: string[];
  callsign: string;
  correctCategoryId: string;
  optionCategoryIds: string[];
  timeLimitSeconds: number | null;
  /** Optional flavor note shown after answering (e.g. why this phraseology matters). */
  explanation: string;
}

export interface QuizAnswerResult {
  question: QuizQuestion;
  chosenCategoryId: string;
  correct: boolean;
  timedOut: boolean;
  msRemaining: number;
}

export interface ControllerOption {
  id: string;
  text: string;
  correct: boolean;
  /** Shown after the player picks this option. */
  feedback: string;
}

export interface ControllerScenario {
  id: string;
  difficulty: Difficulty;
  /** Short label describing airport/situation context, e.g. "KATC Tower -- Runway 27 operations". */
  context: string;
  /** The pilot's radio call or situation the player must respond to. */
  situation: string[];
  callsign: string;
  options: ControllerOption[];
  timeLimitSeconds: number | null;
}

export interface ControllerAnswerResult {
  scenario: ControllerScenario;
  chosenOptionId: string;
  correct: boolean;
  timedOut: boolean;
}

export interface HighScoreEntry {
  mode: "quiz" | "controller";
  difficulty: Difficulty;
  score: number;
  streak: number;
  date: string; // ISO string
}
