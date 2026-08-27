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

# Production mode (builds & runs all services in production):
pnpm start

# Development mode (runs with hot reload & watching):
pnpm dev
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
├── docs/             # Documentation
└── turbo.json        # Turborepo build configuration
```

### Key Features

- **Music System** — LavaLink 4.2.2 + lavalink-client v2.10.4 with SoundCloud (default), Spotify, Bandcamp, and optional YouTube (`YOUTUBE_API_KEY`)
- **Dashboard** — Next.js 15 with server settings, command management, live queue, welcome editor
- **Bot-Dashboard Integration** — Live state API on port 3001 for real-time player data
- **Queue Persistence** — Music queue survives bot restarts via Redis
- **Audio Filters** — Bass boost, nightcore, vaporwave, 8D, slowed, karaoke

## Commands

| Category | Commands |
|----------|----------|
| **Music** | `/play`, `/playnow`, `/pause`, `/resume`, `/skip`, `/previous`, `/stop`, `/disconnect`, `/queue`, `/remove`, `/clear`, `/shuffle`, `/loop`, `/move`, `/nowplaying`, `/lyrics`, `/search`, `/spotify`, `/soundcloud`, `/bassboost`, `/nightcore`, `/vaporwave`, `/8d`, `/slowed`, `/resetfilters` |
| **Moderation** | `/kick`, `/ban`, `/unban`, `/mute`, `/unmute`, `/warn`, `/purge`, `/slowmode` |
| **Info** | `/serverinfo`, `/userinfo`, `/roleinfo`, `/avatar`, `/stats`, `/ping` |
| **Fun** | `/connect4`, `/tictactoe`, `/trivia`, `/trivia set-points`, `/trivia stop`, `/trivia leaderboards`, `/rps`, `/coinflip`, `/dice` |
| **GIFs** | `/gif`, `/anime`, `/amongus`, `/cat`, `/doggo`, `/jojo`, `/gintama`, `/baka`, `/hug`, `/pat`, `/slap`, `/waifu` |
| **Twitch** | `/game`, `/set twitch` |
| **Administration** | `/set` (unified server settings: volume, autorole, logchannel, logging, command toggle, twitch alerts) |
| **Other** | `/help`, `/world-news` |

See [docs/commands/](docs/commands/index.md) for full command details and usage.

## API Keys

| Service | Required For | Guide |
|---------|-------------|-------|
| Discord | Bot authentication | [Setup](docs/setup/discord-oauth.md) |
| Twitch | Stream alerts, IGDB | [Getting Twitch API](docs/guides/getting-twitch-api.md) |
| Spotify | Spotify playback (optional) | [Getting Spotify API](docs/guides/getting-spotify-api.md) |
| Klipy | GIF commands | [Getting Klipy API](docs/guides/getting-klipy-api.md) |
| Genius | Lyrics | [Getting Genius API](docs/guides/getting-genius-api.md) |
| NewsAPI | World news | [Getting News API](docs/guides/getting-news-api.md) |
| YouTube | Optional YouTube search | [Getting YouTube API](docs/guides/getting-youtube-api.md) |

## Contributing

Fork it and submit a pull request! Anyone is welcome to suggest new features and improve code quality.

See [Contributing Guide](docs/contributing.md) for development setup.

## Contributors

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/Bacon-Fixation"><img src="https://github.com/Bacon-Fixation.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="Bacon Fixation" title="Bacon Fixation" /></a>
    </td>
    <td>Countless core contributions &amp; maintenance</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/ModoSN"><img src="https://github.com/ModoSN.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="ModoSN" title="ModoSN" /></a>
    </td>
    <td><code>/resolve-ip</code>, <code>/rps</code>, <code>/8ball</code>, <code>/bored</code>, <code>/trump</code>, <code>/advice</code>, <code>/kanye</code>, <code>/urban</code> commands &amp; visual updates</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/PhantomNimbi"><img src="https://github.com/PhantomNimbi.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="PhantomNimbi" title="PhantomNimbi" /></a>
    </td>
    <td>GIF migration, LavaLink v4 migration, full dependency update, dashboard rewrite, bot-dashboard integration, command reorganization</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/natemo"><img src="https://github.com/natemo.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="Natemo6348" title="Natemo6348" /></a>
    </td>
    <td><code>/mute</code>, <code>/unmute</code> moderation commands</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/kfirmeg"><img src="https://github.com/kfirmeg.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="kfirmeg" title="kfirmeg" /></a>
    </td>
    <td>Play command flags &amp; Docker containerization</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/rafaeldamasceno"><img src="https://github.com/rafaeldamasceno.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="rafaeldamasceno" title="rafaeldamasceno" /></a>
    </td>
    <td><code>/trivia</code> music-trivia &amp; Dockerfile improvements</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/navidmafi"><img src="https://github.com/navidmafi.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="navidmafi" title="navidmafi" /></a>
    </td>
    <td><code>LeaveTimeOut</code> &amp; <code>MaxResponseTime</code> voice options</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/NotKyoyo"><img src="https://github.com/NotKyoyo.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="Kyoyo" title="Kyoyo" /></a>
    </td>
    <td>Added back <code>/nowplaying</code></td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/MontejoJorge"><img src="https://github.com/MontejoJorge.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="MontejoJorge" title="MontejoJorge" /></a>
    </td>
    <td>Added back <code>/remind</code></td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/Malok"><img src="https://github.com/Malok.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="malokdev" title="malokdev" /></a>
    </td>
    <td><code>/uptime</code> command</td>
  </tr>
  <tr>
    <td align="center">
      <a href="https://github.com/chimaerra"><img src="https://github.com/chimaerra.png?size=40" width="36" height="36" style="border-radius: 50%;" alt="chimaerra" title="chimaerra" /></a>
    </td>
    <td>Minor command fixes &amp; tweaks</td>
  </tr>
</table>
