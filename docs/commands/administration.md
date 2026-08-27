# Administration Commands

Administrative commands — server owner or admin only.

## Commands

### `/set`
Unified server configuration command.
- **Permission**: `Administrator`
- **Subcommands**:
  - `autorole` — Auto-assign role for new members
  - `logchannel` — Set server log channel
  - `logging` — Toggle server logging on/off
  - `command` — Enable/disable a command for the server
  - `welcome message` — Set custom welcome message text (4-100 chars)
  - `welcome channel` — Set text channel for welcome messages
  - `welcome toggle` — Enable/disable welcome messages
  - `hub setup` — Set up Join-to-Create voice channel hub
  - `hub delete` — Remove Join-to-Create voice channel hub
  - `twitch channel` — Set Twitch alert channel
  - `twitch add` — Track a Twitch streamer
  - `twitch remove` — Stop tracking a Twitch streamer
  - `twitch list` — List tracked Twitch streamers

### `/api`
Manage API keys for bot services (DM only, bot owner).
- **Permission**: Bot owner, DM only
- **Subcommands**:
  - `set` — Set an API key for a service
  - `get` — Check if a specific service is configured
  - `list` — List all configured API keys
  - `delete` — Remove an API key from the database
  - `youtube-oauth` — Complete the YouTube OAuth flow

### `/restart`
Restart the bot or LavaLink server (DM only, bot owner).
- **Permission**: Bot owner, DM only
- **Subcommands**:
  - `all` — Restart the entire bot (default: production mode)
  - `lavalink` — Soft restart LavaLink (refresh node connection)

### `/autorole`
Sets a role to automatically assign to new members.
- **Permission**: `MANAGE_GUILD`
- **Options**: `role` (required, or "none" to disable)
- New members receive this role when they join the server

### `/enable-command`
Enables a previously disabled command for this server.
- **Permission**: `MANAGE_GUILD`
- **Options**: `command` (required, autocomplete)

### `/disable-command`
Disables a command for this server.
- **Permission**: `MANAGE_GUILD`
- **Options**: `command` (required, autocomplete)
- Disabled commands show "This command is disabled" when attempted
