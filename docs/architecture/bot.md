# Bot Architecture

The bot is built on the **Sapphire framework** (discord.js wrapper).

## Entry Point

`apps/bot/src/index.ts` — initializes the Sapphire client, registers listeners, connects to LavaLink.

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
- `lib/music/searchSong.ts` — Search queries (YouTube, Spotify, SoundCloud)
- `lib/music/RedisQueueRepository.ts` — Queue persistence in Redis
