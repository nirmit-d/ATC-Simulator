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

// ---------------------------------------------------------------------------
// Module-level pub/sub so multiple hook instances on the same page stay in
// sync.  When one instance calls setHandle(), all other mounted instances
// receive the update immediately — no cross-tab storage event needed.
// ---------------------------------------------------------------------------
type Subscriber = (handle: string | null) => void;
const subscribers = new Set<Subscriber>();

function notifyAll(handle: string | null) {
  subscribers.forEach((fn) => fn(handle));
}

/**
 * Player's chosen callsign, persisted to localStorage. Used to attribute
 * leaderboard submissions and chat messages to a consistent identity
 * across sessions on this device.
 *
 * Multiple instances of this hook on the same page stay in sync through a
 * module-level subscription — safe to call in sibling components.
 */
export function usePlayerHandle() {
  const [handle, setHandleState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Initialise from storage.
    setHandleState(readHandle());
    setReady(true);

    // Subscribe to in-page updates from other hook instances.
    const subscriber: Subscriber = (next) => setHandleState(next);
    subscribers.add(subscriber);

    // Also listen for cross-tab storage events so all open tabs stay in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next = e.newValue && e.newValue.trim().length > 0 ? e.newValue : null;
        setHandleState(next);
        notifyAll(next);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      subscribers.delete(subscriber);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const setHandle = useCallback((next: string) => {
    const clean = sanitize(next);
    if (!clean) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, clean);
    } catch {
      // Ignore storage failures (e.g. private browsing quota).
    }
    // Update own state and broadcast to all other mounted instances.
    setHandleState(clean);
    notifyAll(clean);
  }, []);

  return { handle, hasHandle: handle !== null, ready, setHandle };
}
