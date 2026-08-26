# Master-Bot Documentation

A Discord Music Bot built with TypeScript, Sapphire, discord.js, Next.js, and React.

## Quick Links

- **New here?** Start with [Installation](setup/installation.md)
- **Just the commands?** See [Command Reference](commands/index.md)
- **Docker deployment?** See [Docker Setup](setup/docker.md)
- **Having issues?** Check [Troubleshooting & FAQ](guides/troubleshooting.md)

## Table of Contents

### Setup

- [Prerequisites](setup/prerequisites.md) — System dependencies
- [Installation](setup/installation.md) — Clone, install, and configure
- [Docker Setup](setup/docker.md) — Docker Compose deployment
- [LavaLink](setup/lavalink.md) — Audio server setup
- [Discord OAuth](setup/discord-oauth.md) — Developer Portal configuration
- [Database](setup/database.md) — PostgreSQL and Prisma
- [Redis](setup/redis.md) — Queue persistence and caching

### Configuration

- [Environment Variables](configuration/env-variables.md) — Every `.env` variable documented
- [LavaLink Config](configuration/lavalink-config.md) — `application.yml` explained

### Architecture

- [Overview](architecture/overview.md) — Monorepo structure
- [Bot](architecture/bot.md) — Sapphire framework and command system
- [Dashboard](architecture/dashboard.md) — Next.js 15 and tRPC
- [Database Schema](architecture/database.md) — Prisma models and relations
- [Bot-Dashboard Integration](architecture/bot-dashboard-integration.md) — Live state API

### Command Reference

- [All Commands](commands/index.md) — Category overview
- [Info](commands/info.md) — Server, user, and role information
- [Music](commands/music.md) — Playback, queue, playlists, and filters
- [Moderation](commands/moderation.md) — Kick, ban, mute, warn, purge
- [Administration](commands/administration.md) — Autorole, command management
- [Logging](commands/logging.md) — Server event logging
- [Fun](commands/fun.md) — Games, quotes, search commands
- [GIFs](commands/gifs.md) — Random GIF commands
- [Twitch](commands/twitch.md) — Stream alerts
- [Other](commands/other.md) — Help menu and world news

### Guides & Instructions

- [Getting a Twitch API Key](guides/getting-twitch-api.md)
- [Getting a Spotify API Key](guides/getting-spotify-api.md)
- [Getting a Klipy API Key](guides/getting-klipy-api.md)
- [Getting a Genius API Key](guides/getting-genius-api.md)
- [Getting a NewsAPI Key](guides/getting-news-api.md)
- [Getting a YouTube Data API Key](guides/getting-youtube-api.md)
- [Troubleshooting & FAQ](guides/troubleshooting.md)
- [Running on Raspberry Pi](guides/raspberry-pi.md)

### Contributing

- [Contributing](contributing.md) — How to contribute
