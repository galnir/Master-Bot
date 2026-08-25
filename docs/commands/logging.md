# Logging Commands

Configure server event logging — messages, members, bans, voice.

## Commands

### `/setlogchannel`
Sets the channel where log events are sent.
- **Permission**: `MANAGE_GUILD`
- **Options**: `channel` (required, text channel)

### `/toggle-logs`
Enables or disables logging for this server.
- **Permission**: `MANAGE_GUILD`
- **Options**: `enabled` (required, boolean)

## Logged Events

When logging is enabled, the following events are logged to the configured channel:

| Event | Description |
|-------|-------------|
| Member Join | New member joins the server |
| Member Leave | Member leaves or is kicked |
| Ban | Member is banned |
| Unban | Member is unbanned |
| Message Delete | Message is deleted |
| Message Edit | Message is edited |
| Voice Join | Member joins a voice channel |
| Voice Leave | Member leaves a voice channel |

## Setup

1. Create a channel for logs (e.g., `#mod-logs`)
2. Run `/setlogchannel channel:#mod-logs`
3. Run `/toggle-logs enabled:true`
