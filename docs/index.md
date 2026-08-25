# Master-Bot Documentation

A Discord Music Bot built with TypeScript, Sapphire, discord.js, Next.js, and React.

## Quick Links

- **New here?** Start with [Installation](setup/installation.md)
- **Just the commands?** See [Command Reference](commands/index.md)
- **Deploying?** Check the [Production Guide](guides/production.md)

## Table of Contents

### Setup

- [Prerequisites](setup/prerequisites.md) — System dependencies
- [Installation](setup/installation.md) — Clone, install, and configure
- [LavaLink](setup/lavalink.md) — Audio server setup
- [Discord OAuth](setup/discord-oauth.md) — Developer Portal configuration
- [Database](setup/database.md) — PostgreSQL and Prisma
- [Redis](setup/redis.md) — Queue persistence and caching

### Configuration

- [Environment Variables](configuration/env-variables.md) — Every `.env` variable documented
- [LavaLink Config](configuration/lavalink-config.md) — `application.yml` explained
- [Bot Settings](configuration/bot-settings.md) — Preconditions, categories, behavior

### Architecture

- [Overview](architecture/overview.md) — Monorepo structure
- [Bot](architecture/bot.md) — Sapphire framework and command system
- [Dashboard](architecture/dashboard.md) — Next.js 15 and tRPC
- [Database Schema](architecture/database.md) — Prisma models and relations
- [Music System](architecture/music-system.md) — LavaLink 4.2.2 and lavalink-client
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

### Guides

- [Getting a Twitch API Key](guides/getting-twitch-api.md)
- [Getting a Spotify API Key](guides/getting-spotify-api.md)
- [Getting a Klipy API Key](guides/getting-klipy-api.md)
- [Getting a Genius API Key](guides/getting-genius-api.md)
- [Running on Raspberry Pi](guides/raspberry-pi.md)

### Contributing

- [Contributing](contributing.md) — How to contribute
