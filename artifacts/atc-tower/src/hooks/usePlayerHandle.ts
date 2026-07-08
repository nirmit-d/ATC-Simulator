import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "atc-tower:player-handle";
const MAX_LENGTH = 24;

function sanitize(raw: string): string {
  return raw.trim().slice(0, MAX_LENGTH);
}

function readHandle(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

/**
 * Player's chosen callsign, persisted to localStorage. Used to attribute
 * leaderboard submissions and chat messages to a consistent identity
 * across sessions on this device.
 */
export function usePlayerHandle() {
  const [handle, setHandleState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setHandleState(readHandle());
    setReady(true);
  }, []);

  const setHandle = useCallback((next: string) => {
    const clean = sanitize(next);
    if (!clean) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // Ignore storage failures (e.g. private browsing quota).
    }
    setHandleState(clean);
  }, []);

  return { handle, hasHandle: handle !== null, ready, setHandle };
}
