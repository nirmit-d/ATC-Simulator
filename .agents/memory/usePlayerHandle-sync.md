---
name: usePlayerHandle cross-instance sync
description: usePlayerHandle hook must use module-level subscribers to sync state across multiple React instances on the same page; localStorage storage events don't fire in the same tab.
---

# usePlayerHandle Cross-Instance Sync

## The Rule
`usePlayerHandle` must maintain a module-level `Set<Subscriber>` so all mounted instances on the same page receive state updates synchronously when any one instance calls `setHandle()`.

**Why:** `window.storage` events only fire in *other* browser tabs, never the same tab. Two components mounting `usePlayerHandle()` separately (e.g. `TowerFrequency` and `CallsignGate`) will not sync via storage events — each hook instance holds its own React state. When `CallsignGate` calls `setHandle()`, `TowerFrequency`'s `handle` stays null, making the send button silently fail.

**How to apply:** Always call `notifyAll(clean)` inside `setHandle` after writing to localStorage, and subscribe each instance in `useEffect`. The current implementation in `artifacts/atc-tower/src/hooks/usePlayerHandle.ts` follows this pattern — do not simplify it back to bare localStorage reads.
