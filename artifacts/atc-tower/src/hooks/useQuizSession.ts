import { useCallback, useEffect, useRef, useState } from "react";
import { DIFFICULTY_CONFIG, generateQuizQuestion, scoreForAnswer } from "@/game/quizEngine";
import type { Difficulty, QuizAnswerResult, QuizQuestion } from "@/game/types";
import { useHighScores } from "@/hooks/useHighScores";
import { usePlayerHandle } from "@/hooks/usePlayerHandle";
import { useSubmitScore } from "@workspace/api-client-react";

export type QuizPhase = "playing" | "answered" | "finished";

export interface QuizSessionState {
  phase: QuizPhase;
  difficulty: Difficulty;
  question: QuizQuestion | null;
  msRemaining: number | null;
  score: number;
  streak: number;
  bestStreak: number;
  questionsAnswered: number;
  correctCount: number;
  lastResult: QuizAnswerResult | null;
}

const TICK_MS = 100;

/**
 * Drives one play session of the "identify the order" quiz mode.
 * The quiz never truly "ends" -- it plays until the player leaves --
 * but `finished` state is available if a future timed-mode wants it.
 */
export function useQuizSession(difficulty: Difficulty) {
  const { recordScore, bestFor } = useHighScores();
  const { handle } = usePlayerHandle();
  const submitScore = useSubmitScore();
  const [state, setState] = useState<QuizSessionState>(() => ({
    phase: "playing",
    difficulty,
    question: generateQuizQuestion(difficulty),
    msRemaining: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    questionsAnswered: 0,
    correctCount: 0,
    lastResult: null,
  }));

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finalizeAnswer = useCallback(
    (chosenCategoryId: string | null, timedOut: boolean) => {
      setState((prev) => {
        if (!prev.question || prev.phase !== "playing") return prev;
        const correct = !timedOut && chosenCategoryId === prev.question.correctCategoryId;
        const msRemaining = prev.msRemaining ?? 0;
        const gained = scoreForAnswer(prev.difficulty, correct, msRemaining, prev.question.timeLimitSeconds);
        const streak = correct ? prev.streak + 1 : 0;
        const result: QuizAnswerResult = {
          question: prev.question,
          chosenCategoryId: chosenCategoryId ?? "",
          correct,
          timedOut,
          msRemaining,
        };
        return {
          ...prev,
          phase: "answered",
          score: prev.score + gained,
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
          questionsAnswered: prev.questionsAnswered + 1,
          correctCount: prev.correctCount + (correct ? 1 : 0),
          lastResult: result,
        };
      });
      clearTimer();
    },
    [clearTimer],
  );

  useEffect(() => {
    clearTimer();
    if (state.phase !== "playing" || !state.question || state.question.timeLimitSeconds == null) {
      return;
    }
    timerRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.phase !== "playing" || prev.msRemaining == null) return prev;
        const next = prev.msRemaining - TICK_MS;
        if (next <= 0) {
          return { ...prev, msRemaining: 0 };
        }
        return { ...prev, msRemaining: next };
      });
    }, TICK_MS);
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.question?.id, state.phase]);

  useEffect(() => {
    if (state.phase === "playing" && state.msRemaining === 0) {
      finalizeAnswer(null, true);
    }
  }, [state.msRemaining, state.phase, finalizeAnswer]);

  const answer = useCallback(
    (categoryId: string) => {
      finalizeAnswer(categoryId, false);
    },
    [finalizeAnswer],
  );

  const next = useCallback(() => {
    setState((prev) => {
      const question = generateQuizQuestion(prev.difficulty);
      const limitMs = question.timeLimitSeconds != null ? question.timeLimitSeconds * 1000 : null;
      return {
        ...prev,
        phase: "playing",
        question,
        msRemaining: limitMs,
        lastResult: null,
      };
    });
  }, []);

  const endSession = useCallback(() => {
    clearTimer();
    setState((prev) => {
      if (prev.questionsAnswered > 0) {
        recordScore({
          mode: "quiz",
          difficulty: prev.difficulty,
          score: prev.score,
          streak: prev.bestStreak,
          date: new Date().toISOString(),
        });
        if (handle) {
          submitScore.mutate({
            data: { handle, mode: "quiz", difficulty: prev.difficulty, score: prev.score, streak: prev.bestStreak },
          });
        }
      }
      return { ...prev, phase: "finished" };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearTimer, recordScore, handle]);

  // Initialize the ms remaining for the very first question on mount.
  useEffect(() => {
    setState((prev) => {
      if (prev.msRemaining !== null || !prev.question?.timeLimitSeconds) return prev;
      return { ...prev, msRemaining: prev.question.timeLimitSeconds * 1000 };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const config = DIFFICULTY_CONFIG[difficulty];
  const best = bestFor("quiz", difficulty);

  return { state, config, best, answer, next, endSession };
}
