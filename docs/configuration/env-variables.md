# Environment Variables

All environment variables for the Master-Bot monorepo are configured in the root `.env` file. Copy `.env.example` to get started:

```bash
cp .env.example .env
```

## Required Variables

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `DATABASE_URL` | PostgreSQL connection string | [PostgreSQL setup](setup/database.md) |
| `SHADOW_DB_URL` | Shadow DB for Prisma migrations | Same as DATABASE_URL but different DB name |
| `DISCORD_TOKEN` | Bot token from Discord Developer Portal | [Discord OAuth setup](setup/discord-oauth.md) |
| `DISCORD_CLIENT_ID` | Discord application client ID | Same portal as above |
| `DISCORD_CLIENT_SECRET` | Discord application client secret | Same portal as above |
| `NEXTAUTH_SECRET` | Random string for NextAuth sessions | Generate: `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Public dashboard URL (e.g., `http://localhost:3000`) | Your dashboard domain |
| `NEXTAUTH_URL_INTERNAL` | Internal dashboard URL for server-side requests | Usually `http://localhost:3000` |
| `NEXT_PUBLIC_INVITE_URL` | Discord bot invite URL | Discord OAuth2 URL Generator |

## Music System

| Variable | Description | Default |
|----------|-------------|---------|
| `LAVA_HOST` | LavaLink server host | `127.0.0.1` |
| `LAVA_PORT` | LavaLink server port | `2333` |
| `LAVA_PASS` | LavaLink server password | `youshallnotpass` |
| `LAVA_SECURE` | Use secure WebSocket to LavaLink | `false` |
| `BOT_API_URL` | Bot live state API (for dashboard) | `http://127.0.0.1:3001` |
| `BOT_API_SECRET` | Shared secret for dashboard→bot API auth | _(generate a random string)_ |

## Optional Features

| Variable | Description | Required For |
|----------|-------------|--------------|
| `SPOTIFY_CLIENT_ID` | Spotify API client ID | Spotify support (optional — LavaSrc has built-in tokens) |
| `SPOTIFY_CLIENT_SECRET` | Spotify API client secret | Same as above |
| `KLIPY_API` | Klipy API key for GIFs | `/gif`, `/anime`, `/cat`, etc. |
| `GENIUS_API` | Genius API key for lyrics | `/lyrics` command |
| `NEWS_API` | NewsAPI key for world news | `/world-news` command |
| `YOUTUBE_API_KEY` | YouTube Data API key | Optional YouTube search metadata |
| `TWITCH_CLIENT_ID` | Twitch app client ID | Stream alerts, IGDB search |
| `TWITCH_CLIENT_SECRET` | Twitch app client secret | Stream alerts |

## API Key Management

All API keys can be stored in the database via the `/set api` slash command (DM only, bot owner required). DB keys take precedence over `.env` variables. Restart the bot after setting most keys (YouTube refresh token is applied immediately).

| Service Key | Description | Notes |
|-------------|-------------|-------|
| `youtube-refresh-token` | YouTube OAuth refresh token | Set via `/set api youtube-oauth` or `YOUTUBE_REFRESH_TOKEN` in .env |
| `youtube-api-key` | YouTube Data API v3 key | Optional — search metadata |
| `spotify-client-id` | Spotify app client ID | Optional — LavaSrc has built-in tokens |
| `spotify-client-secret` | Spotify app client secret | Optional |
| `twitch-client-id` | Twitch app client ID | Required for stream alerts & IGDB |
| `twitch-client-secret` | Twitch app client secret | Required |
| `genius-api` | Genius API token | Optional — for /lyrics |
| `news-api` | NewsAPI.org key | Optional — for /world-news |
| `klipy-api` | Klipy GIF API key | Optional — for GIF commands |

## Redis

| Variable | Description | Default |
|----------|-------------|---------|
| `REDIS_HOST` | Redis server host | `localhost` |
| `REDIS_PORT` | Redis server port | `6379` |
| `REDIS_PASSWORD` | Redis server password | _(empty)_ |
| `REDIS_DB` | Redis database number | `0` |

## Environment Mode

`NODE_ENV` (`development`, `production`, `test`) is set dynamically by launcher scripts (`dev.mjs`, `start_services.py`) and is intentionally omitted from `.env` / `.env.example`.

## CORS (Dashboard API)

| Variable | Description | Default |
|----------|-------------|---------|
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:3000` |
