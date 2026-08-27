# Bot Architecture

The bot is built on the **Sapphire framework** (discord.js wrapper).

## Entry Point

`apps/bot/src/index.ts` — initializes the Sapphire client, registers listeners, connects to LavaLink.

## Package Structure

```
apps/bot/
├── scripts/              # Bot build & script copy utilities
└── src/                  # Source code
    ├── commands/         # Category-sorted slash commands
    ├── lib/              # API, logger, music engine, twitch, structures
    ├── listeners/        # Sapphire event listeners
    ├── resources/        # Asset resources
    ├── env.ts            # Bot environment validation
    ├── index.ts          # Bot entry point
    └── trpc.ts           # tRPC client connection to API
```

## Bot API (port 3001)

A modular HTTP API at `apps/bot/src/lib/api/` serves real-time data and owner-only endpoints:

```
api/
├── index.ts              # Server setup, route dispatch, owner identification
├── state.ts              # Shared state (client, owner ID, team members)
├── middleware/
│   ├── cors.ts           # CORS headers
│   └── auth.ts           # Bearer token + owner/team verification
└── routes/
    ├── health.ts         # GET /api/bot/health — uptime, memory
    ├── guilds.ts         # GET /api/bot/guilds — all guilds
    ├── guild.ts          # GET /api/bot/guild/:id — guild info, player, queue
    ├── owner.ts          # GET /api/bot/owner — owner ID + team members
    ├── status.ts         # GET /api/bot/status — full bot status (owner-only)
    └── logs.ts           # GET /api/bot/logs — log files (owner-only)
```

**Public endpoints**: `/health`, `/guilds`, `/guild/:id`, `/owner`
**Owner-only endpoints**: `/status`, `/logs/*` — require `Authorization: Bearer <BOT_API_SECRET>` header + `X-User-Id` header

Owner identification uses Discord `/oauth2/applications/@me` at startup. Supports both single-owner apps (`owner.id`) and team-based apps (`team.owner_user_id` + all members with `*` permissions).

## Commands

Commands live in `apps/bot/src/commands/{category}/`:

```
commands/
├── info/            # Server, user, role info
├── moderation/      # Kick, ban, mute, warn, purge, slowmode
├── administration/  # Autorole, enable/disable commands
├── logging/         # Set log channel, toggle logging
├── music/           # Play, pause, skip, queue, search, etc.
├── fun/             # Games, connect-4, tic-tac-toe, etc.
├── gifs/            # Klipy-powered GIF commands
├── twitch/          # Twitch stream alerts, IGDB search
└── other/           # Help (interactive), utility commands
```

### Command Structure

Each command file exports a class that extends `Command` from Sapphire:

```typescript
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
  name: 'example',
  description: 'Example command',
  preconditions: ['GuildOnly']  // Runtime checks
})
export class ExampleCommand extends Command {
  // Register slash command with Discord
  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand(builder =>
      builder.setName(this.name).setDescription(this.description)
    );
  }

  // Handle slash command interaction
  public override async chatInputRun(
    interaction: Command.ChatInputCommandInteraction
  ) {
    return interaction.reply({ content: 'Hello!' });
  }
}
```

### Music Event Lifecycle

Lavalink playback events (`trackStart`, `queueEnd`, `trackError`, `trackStuck`) are handled centrally in `ExtendedClient.ts`:
- **`trackStart`**: Emits `musicSongPlay`, updating Discord with interactive `NowPlayingEmbed` control buttons and synchronizing live queue state to the database via tRPC.
- **`queueEnd`**: Clears active player embeds, updates database queue state to empty, and schedules a 30-second inactivity leave timer.
- **`trackError` / `trackStuck`**: Automatically logs stream errors, attempts track recovery, or skips to the next track gracefully.

## Preconditions

Preconditions are runtime checks that run before a command executes:

- **GuildOnly** — Command must be used in a server (not DMs)
- **isCommandDisabled** — Server admin has disabled this command
- **NSFW** — Command requires NSFW channel

## Listeners

Listeners are in `apps/bot/src/listeners/` and `apps/bot/src/lib/logging/listeners.ts`:

- **Ready** — Bot startup logging
- **GuildMemberAdd** — Welcome messages, autorole
- **MessageDelete** — Logging deleted messages
- **VoiceStateUpdate** — Logging voice channel joins/leaves

## Music System

The music system uses **lavalink-client** to communicate with LavaLink:

- `lib/music/classes/Song.ts` — Song data class
- `lib/music/classes/Queue.ts` — Queue management
- `lib/music/PlayerManager.ts` — Player lifecycle
- `lib/music/searchSong.ts` — Search queries (SoundCloud, Spotify, Bandcamp)
- `lib/music/RedisQueueRepository.ts` — Queue persistence in Redis
- `lib/structures/ExtendedClient.ts` — Registers `trackStart`, `queueEnd`, `trackError`, `trackException`, and `trackStuck` event listeners to handle player state, DB synchronization, and stream error recovery.
