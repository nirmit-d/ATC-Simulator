"""
ATC Tower Trainer - Leaderboard Discord Bot

A standalone Python bot (inspired by the community atc-discord-bot project)
that posts a live leaderboard from the ATC Tower Trainer game into a Discord
channel. It never touches the database directly -- it only calls the game's
public REST API, so it can be hosted anywhere (this project is meant to run
on Orihost) with just two environment variables.

Slash commands:
  /leaderboard mode difficulty [limit]  - fetch and post the current top scores
  /watch [channel] [interval_minutes]   - start auto-refreshing a live leaderboard
                                            message in a channel (admin only)
  /unwatch                              - stop the auto-refreshing leaderboard in this server
"""

import asyncio
import logging
import os
from datetime import datetime, timezone

import aiohttp
import discord
from discord import app_commands
from discord.ext import tasks

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
log = logging.getLogger("atc-leaderboard-bot")

DISCORD_TOKEN = os.environ.get("DISCORD_BOT_TOKEN")
API_BASE_URL = os.environ.get("ATC_API_BASE_URL", "").rstrip("/")

if not DISCORD_TOKEN:
    raise SystemExit("DISCORD_BOT_TOKEN environment variable is required.")
if not API_BASE_URL:
    raise SystemExit(
        "ATC_API_BASE_URL environment variable is required "
        "(e.g. https://your-repl-domain.replit.dev/api or your Vercel/production API URL)."
    )

MODE_CHOICES = [
    app_commands.Choice(name="Quiz", value="quiz"),
    app_commands.Choice(name="Controller", value="controller"),
]
DIFFICULTY_CHOICES = [
    app_commands.Choice(name=label, value=value)
    for value, label in [
        ("easy", "Easy"),
        ("medium", "Medium"),
        ("hard", "Hard"),
        ("nightmare", "Nightmare"),
    ]
]

# In-memory registry of channels with an active auto-refreshing leaderboard.
# Keyed by channel id -> {"message_id", "mode", "difficulty", "limit"}
_watches: dict[int, dict] = {}


class LeaderboardClient:
    def __init__(self, base_url: str):
        self._base_url = base_url
        self._session: aiohttp.ClientSession | None = None

    async def start(self):
        self._session = aiohttp.ClientSession()

    async def close(self):
        if self._session:
            await self._session.close()

    async def get_leaderboard(self, mode: str, difficulty: str, limit: int = 10):
        assert self._session is not None
        params = {"mode": mode, "difficulty": difficulty, "limit": limit}
        async with self._session.get(f"{self._base_url}/leaderboard", params=params) as resp:
            resp.raise_for_status()
            return await resp.json()


api_client = LeaderboardClient(API_BASE_URL)


def build_leaderboard_embed(mode: str, difficulty: str, entries: list) -> discord.Embed:
    title = f"ATC Tower Trainer Leaderboard \u2014 {mode.title()} / {difficulty.title()}"
    embed = discord.Embed(
        title=title,
        color=discord.Color.blurple(),
        timestamp=datetime.now(timezone.utc),
    )
    if not entries:
        embed.description = "No scores recorded yet for this mode and difficulty."
        return embed

    lines = []
    medals = ["\U0001F947", "\U0001F948", "\U0001F949"]
    for idx, entry in enumerate(entries):
        prefix = medals[idx] if idx < len(medals) else f"{idx + 1}."
        lines.append(
            f"{prefix} **{entry['handle']}** \u2014 {entry['score']} pts (best streak: {entry['streak']})"
        )
    embed.description = "\n".join(lines)
    embed.set_footer(text="ATC Tower Trainer")
    return embed


class LeaderboardBot(discord.Client):
    def __init__(self):
        intents = discord.Intents.default()
        super().__init__(intents=intents)
        self.tree = app_commands.CommandTree(self)

    async def setup_hook(self):
        await api_client.start()
        await self.tree.sync()
        refresh_watches.start()

    async def close(self):
        refresh_watches.cancel()
        await api_client.close()
        await super().close()


client = LeaderboardBot()


@client.tree.command(name="leaderboard", description="Show the current ATC Tower Trainer leaderboard")
@app_commands.choices(mode=MODE_CHOICES, difficulty=DIFFICULTY_CHOICES)
@app_commands.describe(limit="How many entries to show (max 25)")
async def leaderboard(
    interaction: discord.Interaction,
    mode: app_commands.Choice[str],
    difficulty: app_commands.Choice[str],
    limit: int = 10,
):
    await interaction.response.defer()
    limit = max(1, min(limit, 25))
    try:
        entries = await api_client.get_leaderboard(mode.value, difficulty.value, limit)
    except Exception:
        log.exception("Failed to fetch leaderboard")
        await interaction.followup.send("Couldn't reach the ATC Tower Trainer API. Try again shortly.")
        return

    embed = build_leaderboard_embed(mode.value, difficulty.value, entries)
    await interaction.followup.send(embed=embed)


@client.tree.command(name="watch", description="Auto-refresh a live leaderboard message in this channel (admin only)")
@app_commands.choices(mode=MODE_CHOICES, difficulty=DIFFICULTY_CHOICES)
@app_commands.describe(limit="How many entries to show (max 25)")
@app_commands.checks.has_permissions(manage_guild=True)
async def watch(
    interaction: discord.Interaction,
    mode: app_commands.Choice[str],
    difficulty: app_commands.Choice[str],
    limit: int = 10,
):
    limit = max(1, min(limit, 25))
    await interaction.response.defer()
    try:
        entries = await api_client.get_leaderboard(mode.value, difficulty.value, limit)
    except Exception:
        log.exception("Failed to fetch leaderboard")
        await interaction.followup.send("Couldn't reach the ATC Tower Trainer API. Try again shortly.")
        return

    embed = build_leaderboard_embed(mode.value, difficulty.value, entries)
    message = await interaction.followup.send(embed=embed, wait=True)

    _watches[interaction.channel_id] = {
        "message_id": message.id,
        "mode": mode.value,
        "difficulty": difficulty.value,
        "limit": limit,
    }
    log.info("Watching leaderboard in channel %s", interaction.channel_id)


@client.tree.command(name="unwatch", description="Stop the auto-refreshing leaderboard in this channel (admin only)")
@app_commands.checks.has_permissions(manage_guild=True)
async def unwatch(interaction: discord.Interaction):
    removed = _watches.pop(interaction.channel_id, None)
    if removed:
        await interaction.response.send_message("Stopped auto-refreshing the leaderboard in this channel.")
    else:
        await interaction.response.send_message("There's no auto-refreshing leaderboard active in this channel.")


@tasks.loop(minutes=5)
async def refresh_watches():
    for channel_id, watch_state in list(_watches.items()):
        channel = client.get_channel(channel_id)
        if channel is None:
            continue
        try:
            message = await channel.fetch_message(watch_state["message_id"])
            entries = await api_client.get_leaderboard(
                watch_state["mode"], watch_state["difficulty"], watch_state["limit"]
            )
            embed = build_leaderboard_embed(watch_state["mode"], watch_state["difficulty"], entries)
            await message.edit(embed=embed)
        except discord.NotFound:
            log.warning("Watched leaderboard message missing in channel %s, dropping watch", channel_id)
            _watches.pop(channel_id, None)
        except Exception:
            log.exception("Failed to refresh leaderboard in channel %s", channel_id)


@refresh_watches.before_loop
async def before_refresh_watches():
    await client.wait_until_ready()


if __name__ == "__main__":
    client.run(DISCORD_TOKEN)
