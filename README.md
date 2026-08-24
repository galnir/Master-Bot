# A Discord Music Bot written in TypeScript using Sapphire, discord.js, Next.js and React

[![image](https://img.shields.io/badge/language-typescript-blue)](https://www.typescriptlang.org)
[![image](https://img.shields.io/badge/node-%3E%3D%2020.0.0-blue)](https://nodejs.org/)

## System dependencies

- [Node.js >= 20](https://nodejs.org/en/download/)
- [pnpm](https://pnpm.io/installation) (`npm install -g pnpm`)
- [Java 17](https://www.azul.com/downloads/?package=jdk#download-openjdk) (required for LavaLink)
- [PostgreSQL](https://www.postgresql.org/download/) (database)
- [Redis](https://redis.io/download/) (queue persistence and caching)

## Setup

### 1. Clone and install

```bash
git clone https://github.com/galnir/Master-Bot.git
cd Master-Bot
pnpm install
```

### 2. LavaLink

Create an `application.yml` file in the root folder and copy the contents of `application.yml.example` into it.

Download the latest LavaLink jar from [here](https://github.com/lavalink-devs/Lavalink/releases) and place it in the root folder.

### 3. PostgreSQL

#### Linux

Either from the official site or follow the tutorial for your [distro](https://www.digitalocean.com/community/tutorial_collections/how-to-install-and-use-postgresql).

#### macOS

`brew install postgresql`

#### Windows

Getting Postgres and Prisma to work together on Windows is not worth the hassle. Create an account on [heroku](https://dashboard.heroku.com/apps) and follow these steps:

1. Open the dashboard and click on 'New' > 'Create new app', give it a name and select the closest region to you then click on 'Create app'.
2. Go to 'Resources' tab, under 'Add-ons' search for 'Heroku Postgres' and select it. Click 'Submit Order Form' and then do the same step again (create another postgres instance).
3. Click on each 'Heroku Postgres' addon you created, go to 'Settings' tab > Database Credentials > View Credentials and copy each one's URI to either `DATABASE_URL` or `SHADOW_DB_URL` in the .env file you will be creating in the settings section.

### 4. Redis

#### macOS

`brew install redis`

#### Windows

Download from [here](https://redis.io/download/).

#### Linux

Follow the instructions [here](https://redis.io/docs/getting-started/installation/install-redis-on-linux/).

### 5. Environment Variables

Create a `.env` file in the root directory and copy the contents of `.env.example` to it.

```env
# DB URL
DATABASE_URL="postgresql://john:doe@localhost:5432/master-bot?schema=public"
SHADOW_DB_URL="postgresql://john:doe@localhost:5432/master-bot-shadow?schema=public"

# Bot Token
DISCORD_TOKEN=""

# Auth
NEXTAUTH_SECRET="somesupersecrettwelvelengthword"
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_INVITE_URL="https://discord.com/api/oauth2/authorize?client_id=yourclientid&permissions=8&scope=bot"

# Discord OAuth
DISCORD_CLIENT_ID=""
DISCORD_CLIENT_SECRET=""

# Lavalink
LAVA_HOST="localhost"
LAVA_PASS="youshallnotpass"
LAVA_PORT=2333
LAVA_SECURE=false

# Spotify (optional)
SPOTIFY_CLIENT_ID=""
SPOTIFY_CLIENT_SECRET=""

# Twitch (optional - for stream alerts)
TWITCH_CLIENT_ID=""
TWITCH_CLIENT_SECRET=""

# IGDB (optional - for game search)
IGDB_CLIENT_ID=""
IGDB_CLIENT_SECRET=""

# APIs (optional)
GIPHY_API=""
GENIUS_API=""
```

#### Discord OAuth

Go to the OAuth2 tab in the [Discord Developer Portal](https://discord.com/developers/applications), copy the Client ID to `DISCORD_CLIENT_ID` and generate a secret to place in `DISCORD_CLIENT_SECRET`.

Add these redirect URIs:

- `http://localhost:3000/api/auth/callback/discord`
- `http://yourdomain:3000/api/auth/callback/discord`

#### Lavalink

Leave defaults as-is as long as the values match your `application.yml`.

#### Spotify and Twitch

Create an application in each platform's developer portal and paste the relevant values. Spotify is used for playing Spotify tracks. Twitch credentials are used for both stream alerts and IGDB game search.

#### GIF Features

`GIPHY_API` is required for the GIPHY-based GIF commands (`/gif`, `/anime`, `/amongus`, `/doggo`, `/jojo`, `/gintama`). The Nekos.best commands (`/cat`, `/baka`, `/hug`, `/pat`, `/slap`) and `/waifu` (waifu.im) work without any API key.

`GENIUS_API` is required for the `/lyrics` command.

## Running the Bot

The bot process manages the dashboard automatically. Start everything with:

```bash
# Start LavaLink, Bot, and Dashboard together
python -m _scripts.start_services --all
```

Or start services individually:

```bash
python -m _scripts.start_services --lavalink
python -m _scripts.start_services --bot
python -m _scripts.start_services --dashboard   # standalone dashboard only
```

### Manual startup (alternative)

1. Start LavaLink: `java -jar Lavalink.jar`
2. Start the bot: `pnpm dev` (this automatically starts the dashboard as a child process)

### Service management

```bash
python -m _scripts.start_services --status      # Check running services
python -m _scripts.start_services --stop --all   # Stop all services
python -m _scripts.start_services --restart      # Restart all services
python -m _scripts.start_services --logs         # View service logs (debug mode)
```

## Commands

### Music (23 commands)

| Command            | Description                                                            | Usage                              |
| ------------------ | ---------------------------------------------------------------------- | ---------------------------------- |
| `/play`            | Play any song or playlist from YouTube, Spotify, and more              | `/play darude sandstorm`           |
| `/pause`           | Pause the current playing song                                         | `/pause`                           |
| `/resume`          | Resume the current paused song                                         | `/resume`                          |
| `/leave`           | Make the bot leave its voice channel and stop playing                  | `/leave`                           |
| `/skip`            | Skip the current song playing                                          | `/skip`                            |
| `/skipto`          | Skip to a specific track in the queue                                  | `/skipto 5`                        |
| `/remove`          | Remove a specific song from the queue by position                      | `/remove 4`                        |
| `/queue`           | Display the song queue                                                 | `/queue`                           |
| `/shuffle`         | Shuffle the song queue                                                 | `/shuffle`                         |
| `/volume`          | Set the volume (0-200)                                                 | `/volume 80`                       |
| `/move`            | Move a track to a different position in queue                          | `/move 8 1`                        |
| `/lyrics`          | Get lyrics of any song (powered by Genius)                             | `/lyrics darude sandstorm`         |
| `/create-playlist` | Create a custom playlist                                               | `/create-playlist myplaylist`      |
| `/save-to-playlist`| Save a song to a custom playlist                                       | `/save-to-playlist myplaylist URL` |
| `/remove-from-playlist` | Remove a track from a saved playlist                             | `/remove-from-playlist myplaylist 1` |
| `/display-playlist`| Display a saved playlist                                               | `/display-playlist myplaylist`     |
| `/my-playlists`    | Display your saved playlists                                           | `/my-playlists`                    |
| `/delete-playlist` | Delete a saved playlist                                                | `/delete-playlist myplaylist`      |
| `/bassboost`       | Boost the bass of the playing track                                    | `/bassboost`                       |
| `/nightcore`       | Enable/disable nightcore filter                                        | `/nightcore`                       |
| `/karaoke`         | Enable/disable karaoke filter                                          | `/karaoke`                         |
| `/vaporwave`       | Enable/disable vaporwave filter                                        | `/vaporwave`                       |
| `/seek`            | Seek to a specific point in a track (in seconds)                       | `/seek 30`                         |

### GIFs (12 commands)

| Command     | Description            | API             | Notes                            |
| ----------- | ---------------------- | --------------- | -------------------------------- |
| `/cat`      | Random cat gif         | Nekos.best      |                                  |
| `/baka`     | Random baka gif        | Nekos.best      |                                  |
| `/hug`      | Random hug gif         | Nekos.best      |                                  |
| `/pat`      | Random pat gif         | Nekos.best      |                                  |
| `/slap`     | Random slap gif        | Nekos.best      |                                  |
| `/gif`      | Random gif             | GIPHY           | Requires `GIPHY_API`             |
| `/anime`    | Random anime gif       | GIPHY           | Requires `GIPHY_API`             |
| `/amongus`  | Random Among Us gif    | GIPHY           | Requires `GIPHY_API`             |
| `/doggo`    | Random dog gif         | GIPHY           | Requires `GIPHY_API`             |
| `/jojo`     | Random JoJo gif        | GIPHY           | Requires `GIPHY_API`             |
| `/gintama`  | Random Gintama gif     | GIPHY           | Requires `GIPHY_API`             |
| `/waifu`    | Random waifu image     | waifu.im        | Supports tag/sort options, NSFW-aware |

### Other (22 commands)

| Command              | Description                                              | Usage                                    |
| -------------------- | -------------------------------------------------------- | ---------------------------------------- |
| `/about`             | Display info about the bot                               | `/about`                                 |
| `/help`              | Get the command list or details for a specific command    | `/help play`                             |
| `/ping`              | Replies with pong                                        | `/ping`                                  |
| `/avatar`            | Get a user's avatar                                      | `/avatar @user`                          |
| `/game-search`       | Search for video game information (via IGDB)             | `/game-search super-metroid`             |
| `/games`             | Play games like Connect 4 and Tic Tac Toe               | `/games`                                 |
| `/reddit`            | Get posts from a subreddit                               | `/reddit memes sort:hot`                 |
| `/translate`         | Translate text between languages (Google Translate)      | `/translate english ありがとう`          |
| `/speedrun`          | Look up world records for a game                         | `/speedrun super-metroid`                |
| `/tv-show-search`    | Get TV show information                                  | `/tv-show-search breaking bad`           |
| `/random`            | Generate a random number between two values              | `/random 0 100`                          |
| `/8ball`             | Get the answer to anything                               | `/8ball Is this bot awesome?`            |
| `/rockpaperscissors` | Play rock paper scissors                                 | `/rockpaperscissors rock`                |
| `/advice`            | Get some advice                                          | `/advice`                                |
| `/chucknorris`       | Get a satirical fact about Chuck Norris                  | `/chucknorris`                           |
| `/fortune`           | Get a fortune cookie tip                                 | `/fortune`                               |
| `/insult`            | Generate an evil insult                                  | `/insult`                                |
| `/kanye`             | Get a random Kanye West quote                            | `/kanye`                                 |
| `/motivation`        | Get a random motivational quote                          | `/motivation`                            |
| `/trump`             | Get a random Trump quote                                 | `/trump`                                 |
| `/urban`             | Get definitions from Urban Dictionary                    | `/urban javascript`                      |
| `/activity`          | Generate an invite link to a voice channel's activity    | `/activity voicechannel Chill`           |

### Twitch (4 commands)

| Command                | Description                                 | Usage                                      |
| ---------------------- | ------------------------------------------- | ------------------------------------------ |
| `/add-streamer`        | Add a Twitch stream alert                   | `/add-streamer streamer:bacon_fixation channel:#alerts` |
| `/remove-streamer`     | Remove a Twitch stream alert                | `/remove-streamer streamer:bacon_fixation channel:#alerts` |
| `/show-announcer-list` | Display the server's Twitch notification list| `/show-announcer-list`                     |
| `/twitch-status`       | Check the status of a Twitch streamer       | `/twitch-status streamer:bacon_fixation`   |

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
└── turbo.json        # Turborepo build configuration
```

### Bot-Dashboard Integration

- The bot process spawns the dashboard as a child process on startup
- The bot exposes a live state HTTP API on port 3001 for real-time data
- The dashboard queries the bot API for guild presence and player state
- Port 3000 is used for the dashboard (Next.js, tRPC, Discord OAuth)

### Music System

- **LavaLink 4.2.2** for audio processing
- **lavalink-client v2.10.4** for Node.js integration
- **YouTube Source Plugin 1.18.2** with multiple client configurations
- **SoundCloud fallback** when YouTube playback fails
- Audio filters: equalizer, nightcore, karaoke, vaporwave, bass boost

## Contributing

Fork it and submit a pull request!
Anyone is welcome to suggest new features and improve code quality!

## Resources

### API Keys

- [Getting a GIPHY API key](https://developers.giphy.com/docs/api/keys) — Required for `/gif`, `/anime`, `/amongus`, `/doggo`, `/jojo`, `/gintama`
- [Getting a Genius API key](https://genius.com/api-clients/new) — Required for `/lyrics`
- [Getting a Twitch API key](https://github.com/Bacon-Fixation/Master-Bot/wiki/Getting-Your-Twitch-API-Info) — Required for stream alerts and IGDB game search
- [Getting a Spotify API key](https://developer.spotify.com/dashboard) — Required for playing Spotify tracks

### Setup Guides

- [Installing Node.js on Debian](https://www.digitalocean.com/community/tutorials/how-to-set-up-a-node-js-application-for-production-on-debian-9)
- [Installing Node.js on Windows](https://treehouse.github.io/installation-guides/windows/node-windows.html)
- [Installing on a Raspberry Pi](https://github.com/galnir/Master-Bot/wiki/Running-the-bot-on-a-Raspberry-Pi)

### LavaLink Setup

- [Using a Repl.it LavaLink server](https://github.com/galnir/Master-Bot/wiki/Setting-Up-LavaLink-with-a-Replit-server)
- [Using a public LavaLink server](https://github.com/galnir/Master-Bot/wiki/Setting-Up-LavaLink-with-a-public-LavaLink-Server)
- [Using an Internal LavaLink server](https://github.com/galnir/Master-Bot/wiki/Setting-up-LavaLink-with-an-Internal-LavaLink-server)

## Contributors

**[Bacon Fixation](https://github.com/Bacon-Fixation) - Countless contributions**

[ModoSN](https://github.com/ModoSN) - 'resolve-ip', 'rps', '8ball', 'bored', 'trump', 'advice', 'kanye', 'urban dictionary' commands and visual updates

[PhantomNimbi](https://github.com/PhantomNimbi) - GIF command migration (Tenor to Nekos.best/GIPHY/waifu.im), LavaLink v4 migration, full dependency update, dashboard rewrite, bot-dashboard integration

[Natemo6348](https://github.com/Natemo6348) - 'mute', 'unmute'

[kfirmeg](https://github.com/kfirmeg) - play command flags, dockerization, docker wiki

[rafaeldamasceno](https://github.com/rafaeldamasceno) - 'music-trivia' and Dockerfile improvements, minor tweaks

[navidmafi](https://github.com/navidmafi) - 'LeaveTimeOut' and 'MaxResponseTime' options, update issue template, fix leave command

[Kyoyo](https://github.com/NotKyoyo) - added back 'now-playing'

[MontejoJorge](https://github.com/MontejoJorge) - added back 'remind'

[malokdev](https://github.com/malokdev) - 'uptime' command

[chimaerra](https://github.com/chimaerra) - minor command tweaks
