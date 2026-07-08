# ATC Tower Trainer — Leaderboard Discord Bot

A standalone Python bot that posts the ATC Tower Trainer game's live leaderboard
into a Discord channel. It's independent of the main project — it only talks to
the game's public REST API over HTTP, so it can be hosted anywhere (built for
**Orihost**, but any host that can run a long-lived Python process works).

This bot is meant to be added into an existing Discord server (with other bots
already present) as a standalone addition — it only registers its own slash
commands and does not touch anything else in the server.

## Commands

- `/leaderboard mode difficulty [limit]` — post a one-off leaderboard snapshot.
- `/watch mode difficulty [limit]` — (needs Manage Server permission) pin a leaderboard
  message in the current channel that auto-refreshes every 5 minutes.
- `/unwatch` — stop auto-refreshing the leaderboard in the current channel.

## Setup

1. Create a Discord application + bot at https://discord.com/developers/applications,
   copy the **Bot Token**, and invite the bot to your server with the
   `applications.commands` and `bot` scopes (no privileged intents are required).
2. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and fill in:
   - `DISCORD_BOT_TOKEN` — the bot token from step 1.
   - `ATC_API_BASE_URL` — the ATC Tower Trainer API's base URL, including the
     `/api` prefix (e.g. `https://<your-repl-domain>/api` in development, or
     your production/Vercel-fronted API URL once deployed).
4. Run it:

   ```bash
   python main.py
   ```

   (Load the `.env` file however your host expects — e.g. `python-dotenv`,
   a process manager's env config, or your shell's own env export. Orihost
   typically lets you set environment variables directly in its dashboard —
   set them there instead of committing a `.env` file.)

## Notes

- The bot never connects to the game's database directly — it only calls the
  read-only `GET /leaderboard` endpoint, so it needs no database credentials.
- Slash commands sync globally on startup, which can take up to an hour to
  propagate the first time on a brand-new application; subsequent commands
  update near-instantly in servers the bot is already in.
- Do not commit your real bot token. `.env` is already covered by this repo's
  root `.gitignore`.
