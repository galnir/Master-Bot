# Architecture Overview

Master-Bot is a **pnpm monorepo** with four main packages:

```
Master-Bot/
├── apps/
│   ├── bot/          # Discord bot (Sapphire framework)
│   │   ├── scripts/  # Bot build & script copy utilities
│   │   └── src/      # Commands, listeners, music engine & bot API
│   └── dashboard/    # Next.js 15 dashboard
├── packages/
│   ├── api/          # tRPC API (shared between bot & dashboard)
│   ├── auth/         # NextAuth.js (Discord OAuth)
│   ├── db/           # Prisma ORM (PostgreSQL)
│   └── turbo/        # Shared Turborepo config
├── scripts/          # Root launchers, service health checkers & process managers
└── docs/             # Documentation (this site)
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Bot Framework | Sapphire | 4.8.2 |
| Discord.js | discord.js | 14.27 |
| Music | LavaLink + lavalink-client | 4.2.2 / 2.10.4 |
| API | tRPC | 11.x |
| Dashboard | Next.js | 15.5.23 |
| Auth | NextAuth.js | 5.x |
| ORM | Prisma | 6.19.3 |
| Database | PostgreSQL | 16+ |
| Cache | Redis | 8+ |
| TypeScript | TypeScript | 5.9.3 |
| Build | Turborepo | 2.4.0 |
| Package Manager | pnpm | 10.x |

## Data Flow

```
Discord Gateway ←→ Bot (Sapphire) ←→ LavaLink (music)
                      ↕
                   tRPC API ←→ Dashboard (Next.js)
                      ↕
                   Prisma ORM ←→ PostgreSQL
                      ↕
                   Redis (cache/queue)
```

## Key Concepts

- **Commands** — Chat input commands organized by category
- **Preconditions** — Runtime checks before command execution (guild-only, NSFW, etc.)
- **Listeners** — Gateway events (member join, message delete, etc.)
- **tRPC Routers** — API endpoints shared between bot and dashboard
- **Queue Persistence** — Music queue stored in Redis, survives restarts
- **Command Toggles** — Per-server enable/disable commands via database

## Process Launchers & Service Management (`scripts/`)

The repository root `scripts/` directory manages service startup, TCP port health checking, PID tracking, and log output streaming:

| Script | Command | Description |
|--------|---------|-------------|
| `scripts/dev.mjs` | `pnpm dev` | Full development launcher (`LOG_LEVEL=debug`, background services, filtered console UI) |
| `scripts/start.mjs` | `pnpm start` | Full production launcher (`LOG_LEVEL=info`, `NODE_ENV=production`) |
| `scripts/helpers.mjs` | — | Shared TCP port checking (`isPortOpen`), process tree killing, cross-platform `JAVA_HOME` resolution, and log formatters |
| `scripts/start-bot.mjs` | `pnpm start:bot` | Standalone bot process launcher |
| `scripts/start-dashboard.mjs` | `pnpm start:dashboard` | Standalone Next.js dashboard launcher |
| `scripts/start-lavalink.mjs` | `pnpm start:lavalink` | Standalone LavaLink audio server launcher |
| `scripts/status.mjs` | `pnpm status` | Displays live connection and process status of background services |
| `scripts/stop.mjs` | `pnpm stop` | Terminates running service processes gracefully |
| `scripts/logs.mjs` | `pnpm logs [service]` | Streams log files for specific services (`lavalink`, `bot`, `dashboard`, `tsc`) |
