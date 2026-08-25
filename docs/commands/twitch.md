# Twitch Commands

Twitch integration — stream alerts and game search via IGDB.

## Commands

### `/add-twitch-channel`
Add a Twitch channel to receive stream alerts.
- **Permission**: `MANAGE_GUILD`
- **Options**: `channel` (Twitch username), `discord-channel` (where to send alerts)

### `/remove-twitch-channel`
Remove a Twitch channel from alerts.
- **Permission**: `MANAGE_GUILD`

### `/twitch-alerts`
Enable or disable all Twitch alerts for this server.
- **Permission**: `MANAGE_GUILD`

### `/game`
Search for game information via IGDB (Internet Game Database).
- **Options**: `query` (game name)
- Returns: game title, release date, rating, cover art, summary

## Setup

1. Create a Twitch application at [dev.twitch.tv](https://dev.twitch.tv/console/apps)
2. Add credentials to `.env`:
   ```bash
   TWITCH_CLIENT_ID="your_client_id"
   TWITCH_CLIENT_SECRET="your_client_secret"
   IGDB_CLIENT_ID="your_igdb_client_id"    # Same as Twitch
   IGDB_CLIENT_SECRET="your_igdb_client_secret"  # Same as Twitch
   ```
3. IGDB uses Twitch OAuth for authentication

## How Alerts Work

When a monitored Twitch channel goes live:
1. Bot detects the stream via Twitch API polling
2. Sends an embed to the configured Discord channel
3. Embed includes: stream title, game, viewer count, thumbnail
