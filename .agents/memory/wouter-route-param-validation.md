---
name: Wouter route param validation
description: Why raw useParams() values must be validated against an allowed set before use, not just type-cast.
---

Casting a wouter `useParams()` string (e.g. `params.difficulty as Difficulty`) without checking it's actually one of the allowed values lets any URL segment through. Downstream code indexing a config map by that value (e.g. `DIFFICULTY_CONFIG[difficulty]`) then dereferences `undefined` and crashes at runtime — TypeScript won't catch it because the cast lies about the type.

**Why:** Found via code review on a game with `/quiz/:difficulty` style routes — `/quiz/foo` matched the route and crashed instead of showing a 404 or falling back.

**How to apply:** For any route param that's supposed to be a fixed union/enum, write a small type guard (`value is Difficulty`) checking membership in the known list, and redirect/fallback (e.g. `<Redirect to="/" />`) when it fails, rather than casting directly.
