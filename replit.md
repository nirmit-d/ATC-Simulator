# ATC Tower Trainer

A browser-based air traffic control training game. Players choose between two modes:
- **Identify the Order** — multiple-choice quiz on ATC phraseology across four difficulties (Easy/Medium/Hard/Nightmare)
- **Be the Controller** — interactive scenario where you pick the correct ATC response; 3 strikes and you're out

A global leaderboard (Roster) and real-time text chat (Tower Frequency) connect all players. A Discord bot posts live leaderboard snapshots to a server channel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/atc-tower run dev` — run the frontend (port set via $PORT)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm run build:vercel` — build only lib packages + atc-tower (used by Vercel CI)
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS v4, Wouter (routing), TanStack Query
- API: Express 5 + WebSocket (`ws`) for real-time chat
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from `lib/api-spec/openapi.yaml`)
- Build: esbuild 0.28.1 (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — **source of truth** for all API contracts
- `lib/db/src/schema/` — Drizzle schema (`scores.ts`, `chat.ts`)
- `lib/api-client-react/` — generated React Query hooks
- `lib/api-zod/` — generated Zod schemas
- `artifacts/atc-tower/src/` — React frontend
- `artifacts/api-server/src/` — Express API + WebSocket chat server
- `bots/atc-discord-bot/` — standalone Python Discord bot (self-hosted on Orihost)

## Architecture decisions

- **Same-process WebSocket**: `attachChatSocket()` attaches the WS server to the same `http.Server` as Express, so no extra port is needed. WS path is `/api/ws/chat`.
- **Leaderboard via REST, chat via WS**: leaderboard reads use generated React Query hooks; real-time chat uses a raw browser WebSocket (no generated client).
- **usePlayerHandle sync**: the hook uses a module-level subscriber list so multiple React instances on the same page stay in sync without cross-tab storage events.
- **Vercel (frontend-only)**: the React app is deployed to Vercel; the Express + WS backend stays on Replit (Vercel's serverless model doesn't support persistent WebSocket connections). `VITE_API_BASE_URL` bridges the two.
- **esbuild overrides**: pnpm workspace override forces esbuild to `^0.28.1` everywhere to close GHSA-g7r4-m6w7-qqqr across the entire dependency graph.

## Product

- Quiz mode: 10-question sessions with a countdown timer; one distractor answer per question
- Controller mode: scenario-based with 3 lives; escalating difficulty
- Scores posted automatically to the global leaderboard after each session (if callsign registered)
- Tower Frequency chat: persistent slide-in panel with live WebSocket updates and history hydration
- Callsign Gate: first-time modal before accessing leaderboard or chat
- Roster page: top scores filterable by mode and difficulty

## Deployment

- **Frontend (Vercel)**: `workspace-nirmit-ds-projects.vercel.app` — auto-deploys from `nirmit-d/ATC-Simulator` `main` branch
  - Set `VITE_API_BASE_URL` in Vercel dashboard to your deployed API URL (e.g. `https://your-api.replit.app/api`)
- **Backend (Replit)**: deploy the api-server artifact; update `VITE_API_BASE_URL` on Vercel + CORS origin list afterwards
- **Discord bot**: self-hosted Python process in `bots/atc-discord-bot/`; needs `DISCORD_BOT_TOKEN` + `ATC_API_BASE_URL`

## Gotchas

- After adding new files to `lib/db/src/schema/`, delete `lib/db/tsconfig.tsbuildinfo` and `lib/db/dist/**/*.d.ts` before running typecheck — stale build cache causes false "not exported" errors.
- `pnpm install --frozen-lockfile` is the CI default; always commit the updated lockfile after package changes.

## User preferences

- Discord bot language: Python
- Chat: single global lobby (no per-room segmentation)
