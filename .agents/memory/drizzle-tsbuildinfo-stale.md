---
name: Drizzle schema tsbuildinfo stale exports
description: After adding new Drizzle schema files, TypeScript project references cache stale .d.ts, causing "not exported" errors that disappear after deleting tsbuildinfo and dist/*.d.ts files.
---

# Drizzle Schema + TypeScript Project References Cache Bug

## The Rule
After adding a new file to `lib/db/src/schema/` and re-exporting it from `lib/db/src/schema/index.ts`, downstream packages may still get TS errors claiming the new export doesn't exist — even though the source is correct.

**Why:** TypeScript's `--build` mode caches compiled output in `*.tsbuildinfo` files. When a new schema file is added, the stale build info can cause the declaration emit to be skipped, so `lib/db/dist/**/*.d.ts` doesn't include the new export. Downstream packages consume the `dist/` declarations, not the source, so they see the old shape.

**How to apply:** After adding new DB schema files, run:
```bash
rm lib/db/tsconfig.tsbuildinfo
rm -rf lib/db/dist/**/*.d.ts lib/db/dist/**/*.d.ts.map
pnpm -w run typecheck:libs
```
This forces a clean rebuild of the declarations. Only needed after structural additions to `lib/db/src/`; routine edits to existing files don't trigger it.
