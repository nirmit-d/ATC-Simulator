import { useCallback, useEffect, useState } from "react";
import type { Difficulty, HighScoreEntry } from "@/game/types";

const STORAGE_KEY = "atc-tower:high-scores";

function readScores(): HighScoreEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HighScoreEntry[];
  } catch {
    return [];
  }
}

function writeScores(scores: HighScoreEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignore storage failures (e.g. private browsing quota).
  }
}

/**
 * Local high-score board, persisted to localStorage. Keeps the best score
 * per (mode, difficulty) pair plus a rolling recent-runs list.
 */
export function useHighScores() {
  const [scores, setScores] = useState<HighScoreEntry[]>([]);

  useEffect(() => {
    setScores(readScores());
  }, []);

  const recordScore = useCallback(
    (entry: HighScoreEntry) => {
      setScores((prev) => {
        const next = [entry, ...prev].slice(0, 50);
        writeScores(next);
        return next;
      });
    },
    [],
  );

  const bestFor = useCallback(
    (mode: "quiz" | "controller", difficulty: Difficulty): HighScoreEntry | null => {
      const matches = scores.filter((s) => s.mode === mode && s.difficulty === difficulty);
      if (matches.length === 0) return null;
      return matches.reduce((best, cur) => (cur.score > best.score ? cur : best));
    },
    [scores],
  );

  return { scores, recordScore, bestFor };
}
