import { useCallback, useEffect, useRef, useState } from "react";
import { generateControllerScenario, controllerScore } from "@/game/controllerEngine";
import { DIFFICULTY_CONFIG } from "@/game/quizEngine";
import type { ControllerAnswerResult, ControllerScenario, Difficulty } from "@/game/types";
import { useHighScores } from "@/hooks/useHighScores";
import { usePlayerHandle } from "@/hooks/usePlayerHandle";
import { useSubmitScore } from "@workspace/api-client-react";

export type ControllerPhase = "playing" | "answered" | "gameover";

export interface ControllerSessionState {
  phase: ControllerPhase;
  difficulty: Difficulty;
  scenario: ControllerScenario | null;
  msRemaining: number | null;
  score: number;
  streak: number;
  bestStreak: number;
  lives: number;
  roundsPlayed: number;
  lastResult: ControllerAnswerResult | null;
}

const TICK_MS = 100;

/**
 * Drives the "Be the Controller" text-based minigame. The player has a pool
 * of lives that depletes on wrong/timed-out answers; the run ends at 0 lives.
 */
export function useControllerSession(difficulty: Difficulty) {
  const { recordScore, bestFor } = useHighScores();
  const { handle } = usePlayerHandle();
  const submitScore = useSubmitScore();
  const config = DIFFICULTY_CONFIG[difficulty];

  const [state, setState] = useState<ControllerSessionState>(() => {
    const scenario = generateControllerScenario(difficulty);
    return {
      phase: "playing",
      difficulty,
      scenario,
      msRemaining: scenario.timeLimitSeconds != null ? scenario.timeLimitSeconds * 1000 : null,
      score: 0,
      streak: 0,
      bestStreak: 0,
      lives: config.controllerLives,
      roundsPlayed: 0,
      lastResult: null,
    };
  });

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finalize = useCallback(
    (chosenOptionId: string | null, timedOut: boolean) => {
      setState((prev) => {
        if (!prev.scenario || prev.phase !== "playing") return prev;
        const chosen = prev.scenario.options.find((o) => o.id === chosenOptionId) ?? null;
        const correct = !timedOut && !!chosen?.correct;
        const gained = controllerScore(prev.difficulty, correct);
        const streak = correct ? prev.streak + 1 : 0;
        const livesLeft = correct ? prev.lives : prev.lives - 1;
        const result: ControllerAnswerResult = {
          scenario: prev.scenario,
          chosenOptionId: chosenOptionId ?? "",
          correct,
          timedOut,
        };
        return {
          ...prev,
          phase: livesLeft <= 0 ? "gameover" : "answered",
          score: prev.score + gained,
          streak,
          bestStreak: Math.max(prev.bestStreak, streak),
          lives: Math.max(0, livesLeft),
          roundsPlayed: prev.roundsPlayed + 1,
          lastResult: result,
        };
      });
      clearTimer();
    },
    [clearTimer],
  );

  useEffect(() => {
    clearTimer();
    if (state.phase !== "playing" || !state.scenario || state.scenario.timeLimitSeconds == null) {
      return;
    }
    timerRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.phase !== "playing" || prev.msRemaining == null) return prev;
        const next = prev.msRemaining - TICK_MS;
        if (next <= 0) return { ...prev, msRemaining: 0 };
        return { ...prev, msRemaining: next };
      });
    }, TICK_MS);
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.scenario?.id, state.phase]);

  useEffect(() => {
    if (state.phase === "playing" && state.msRemaining === 0) {
      finalize(null, true);
    }
  }, [state.msRemaining, state.phase, finalize]);

  const choose = useCallback(
    (optionId: string) => {
      finalize(optionId, false);
    },
    [finalize],
  );

  const next = useCallback(() => {
    setState((prev) => {
      if (prev.lives <= 0) return prev;
      const scenario = generateControllerScenario(prev.difficulty);
      const limitMs = scenario.timeLimitSeconds != null ? scenario.timeLimitSeconds * 1000 : null;
      return { ...prev, phase: "playing", scenario, msRemaining: limitMs, lastResult: null };
    });
  }, []);

  const gameOverRecorded = useRef(false);
  useEffect(() => {
    if (state.phase === "gameover" && !gameOverRecorded.current) {
      gameOverRecorded.current = true;
      recordScore({
        mode: "controller",
        difficulty: state.difficulty,
        score: state.score,
        streak: state.bestStreak,
        date: new Date().toISOString(),
      });
      if (handle) {
        submitScore.mutate({
          data: {
            handle,
            mode: "controller",
            difficulty: state.difficulty,
            score: state.score,
            streak: state.bestStreak,
          },
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.difficulty, state.score, state.bestStreak, recordScore, handle]);

  const restart = useCallback(() => {
    gameOverRecorded.current = false;
    const scenario = generateControllerScenario(difficulty);
    setState({
      phase: "playing",
      difficulty,
      scenario,
      msRemaining: scenario.timeLimitSeconds != null ? scenario.timeLimitSeconds * 1000 : null,
      score: 0,
      streak: 0,
      bestStreak: 0,
      lives: config.controllerLives,
      roundsPlayed: 0,
      lastResult: null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  const best = bestFor("controller", difficulty);

  return { state, config, best, choose, next, restart };
}
