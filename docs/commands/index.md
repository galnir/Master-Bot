# Commands Index

Master-Bot commands are organized by category. Use `/help` in Discord to browse all commands interactively (dynamically loaded from Sapphire's command store).

## Categories

| Category | Commands | Description |
|----------|----------|-------------|
| [Info](info.md) | 6 | Server, user, role information |
| [Moderation](moderation.md) | 8 | Kick, ban, mute, warn, purge |
| [Administration](administration.md) | 3 | Autorole, command enable/disable |
| [Logging](logging.md) | 2 | Log channel, toggle logging |
| [Music](music.md) | 24 | Play, queue, search, filters, Spotify |
| [Fun](fun.md) | 17 | Games, trivia, rps |
| [GIFs](gifs.md) | 12 | GIF commands (Klipy-powered) |
| [Twitch](twitch.md) | 4 | Stream alerts, IGDB search |
| [Other](other.md) | 2 | Help (interactive), world news |

## Command Enable/Disable

Server admins can disable any command via the **dashboard** or the `/enable-command` and `/disable-command` slash commands.

Disabled commands show "This command is disabled in this server" when attempted.

## Preconditions

Some commands have requirements:
- **GuildOnly** — Must be used in a server (most commands)
- **NSFW** — Must be used in an NSFW-marked channel (NSFW commands)
- **DJ Role** — Some music commands require the DJ role
