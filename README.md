# Master-Bot

A Discord Music Bot written in TypeScript using Sapphire, discord.js, Next.js and React.

[![image](https://img.shields.io/badge/language-typescript-blue)](https://www.typescriptlang.org)
[![image](https://img.shields.io/badge/node-%3E%3D%2022.0.0-blue)](https://nodejs.org/)

## System Dependencies

- [Node.js >= 22](https://nodejs.org/en/download/)
- [pnpm](https://pnpm.io/installation) (`npm install -g pnpm`)
- [Java 17](https://adoptium.net/temurin/releases/?version=17) (required for LavaLink)
- [PostgreSQL 16+](https://www.postgresql.org/download/) (database)
- [Redis 8+](https://redis.io/download/) (queue persistence and caching)

## Quick Start

```bash
# Clone and install
git clone https://github.com/galnir/Master-Bot.git
cd Master-Bot
pnpm install

# Configure
cp .env.example .env
cp application.yml.example Lavalink/application.yml
# Edit .env with your tokens

# Start everything (LavaLink + Bot + Dashboard)
python -m _scripts.start_services --all
```

## Documentation

Full documentation is in the [`docs/`](docs/) directory:

| Section | Description |
|---------|-------------|
| [Architecture](docs/architecture/overview.md) | Monorepo structure, tech stack, data flow |
| [Setup Guide](docs/setup/installation.md) | Step-by-step installation |
| [Environment Variables](docs/configuration/env-variables.md) | All `.env` variables |
| [LavaLink Config](docs/configuration/lavalink-config.md) | `application.yml` reference |
| [Commands](docs/commands/index.md) | All commands by category |
| [Contributing](docs/contributing.md) | Development workflow |

## Architecture

```
Master-Bot/
├── apps/
│   ├── bot/          # Discord bot (Sapphire + discord.js + lavalink-client)
│   └── dashboard/    # Web dashboard (Next.js 15 + React 19 + tRPC)
├── packages/
│   ├── api/          # Shared tRPC routers
│   ├── auth/         # NextAuth.js configuration
│   ├── config/       # Shared ESLint and Tailwind configs
│   └── db/           # Prisma schema and client
├── _scripts/         # Python CLI for service management
├── docs/             # Documentation
└── turbo.json        # Turborepo build configuration
```

### Key Features

- **Music System** — LavaLink 4.2.2 + lavalink-client v2.10.4 with YouTube, Spotify, SoundCloud, Bandcamp
- **Dashboard** — Next.js 15 with server settings, command management, live queue, welcome editor
- **Bot-Dashboard Integration** — Live state API on port 3001 for real-time player data
- **Queue Persistence** — Music queue survives bot restarts via Redis
- **Audio Filters** — Bass boost, nightcore, vaporwave, 8D, slowed, karaoke

## Commands

### Music (24 commands)

| Command | Description |
|---------|-------------|
| `/play` | Play any song or playlist (YouTube, Spotify, SoundCloud) |
| `/playnow` | Force play immediately (skips queue) |
| `/pause`, `/resume` | Pause/resume playback |
| `/skip`, `/previous` | Skip or go back |
| `/stop`, `/disconnect` | Stop and clear queue |
| `/queue` | Show current queue |
| `/remove`, `/clear` | Manage queue |
| `/shuffle`, `/loop` | Shuffle and loop modes |
| `/move` | Reorder queue |
| `/nowplaying` | Current track info |
| `/lyrics` | Get song lyrics (Genius) |
| `/search`, `/spotify`, `/soundcloud` | Search with preview |
| `/bassboost`, `/nightcore`, `/vaporwave`, `/8d`, `/slowed`, `/resetfilters` | Audio filters |

### Info (6 commands)

| Command | Description |
|---------|-------------|
| `/serverinfo` | Server information |
| `/userinfo` | User information |
| `/roleinfo` | Role information |
| `/avatar` | User avatar |
| `/stats` | Bot statistics |
| `/ping` | Latency check |

### Moderation (8 commands)

| Command | Description |
|---------|-------------|
| `/kick` | Kick a member |
| `/ban`, `/unban` | Ban/unban a member |
| `/mute`, `/unmute` | Timeout a member |
| `/warn` | Warn a user (recorded) |
| `/purge` | Bulk delete messages |
| `/slowmode` | Set channel slowmode |

### Administration (3 commands)

| Command | Description |
|---------|-------------|
| `/autorole` | Auto-assign role to new members |
| `/enable-command`, `/disable-command` | Toggle commands per server |

### Logging (2 commands)

| Command | Description |
|---------|-------------|
| `/setlogchannel` | Set log output channel |
| `/toggle-logs` | Enable/disable logging |

### Fun (17 commands)

| Command | Description |
|---------|-------------|
| `/connect4`, `/tictactoe` | Interactive games |
| `/trivia`, `/trivia set-points`, `/trivia stop`, `/trivia leaderboards` | Trivia system |
| `/rps`, `/coinflip`, `/dice` | Quick games |

### GIFs (12 commands)

All powered by [Klipy API](https://klipy.com) — requires `KLIPY_API` key.

| Command | Description |
|---------|-------------|
| `/gif` | Random trending GIF |
| `/anime`, `/jojo`, `/gintama` | Anime GIFs |
| `/cat`, `/doggo` | Animal GIFs |
| `/hug`, `/pat`, `/slap`, `/baka` | Reaction GIFs |
| `/amongus` | Among Us GIF |
| `/waifu` | Random waifu image (waifu.im) |

### Twitch (4 commands)

| Command | Description |
|---------|-------------|
| `/add-twitch-channel` | Add stream alert |
| `/remove-twitch-channel` | Remove stream alert |
| `/twitch-alerts` | Enable/disable alerts |
| `/game` | Search game info (IGDB) |

## API Keys

| Service | Required For | Guide |
|---------|-------------|-------|
| Discord | Bot authentication | [Setup](docs/setup/discord-oauth.md) |
| Twitch | Stream alerts, IGDB | [Getting Twitch API](docs/guides/getting-twitch-api.md) |
| Spotify | Spotify playback (optional) | [Getting Spotify API](docs/guides/getting-spotify-api.md) |
| Klipy | GIF commands | [Getting Klipy API](docs/guides/getting-klipy-api.md) |
| Genius | Lyrics | [Getting Genius API](docs/guides/getting-genius-api.md) |

## Contributing

Fork it and submit a pull request! Anyone is welcome to suggest new features and improve code quality.

See [Contributing Guide](docs/contributing.md) for development setup.

## Contributors

**[Bacon Fixation](https://github.com/Bacon-Fixation)** — Countless contributions

[ModoSN](https://github.com/ModoSN) — 'resolve-ip', 'rps', '8ball', 'bored', 'trump', 'advice', 'kanye', 'urban dictionary' commands and visual updates

[PhantomNimbi](https://github.com/PhantomNimbi) — GIF migration (GIPHY/Nekos.best → Klipy), LavaLink v4 migration, full dependency update, dashboard rewrite, bot-dashboard integration, command reorganization

[Natemo6348](https://github.com/Natemo6348) — 'mute', 'unmute'

[kfirmeg](https://github.com/kfirmeg) — play command flags, dockerization

[rafaeldamasceno](https://github.com/rafaeldamasceno) — 'music-trivia' and Dockerfile improvements

[navidmafi](https://github.com/navidmafi) — 'LeaveTimeOut' and 'MaxResponseTime' options

[Kyoyo](https://github.com/NotKyoyo) — added back 'now-playing'

[MontejoJorge](https://github.com/MontejoJorge) — added back 'remind'

[malokdev](https://github.com/malokdev) — 'uptime' command

[chimaerra](https://github.com/chimaerra) — minor command tweaks
