# Moderation Commands

Moderation commands — require appropriate permissions.

## Commands

### `/kick`
Kicks a member from the server.
- **Permission**: `KICK_MEMBERS`
- **Options**: `member` (required), `reason` (optional)

### `/ban`
Bans a member from the server.
- **Permission**: `BAN_MEMBERS`
- **Options**: `member` (required), `reason` (optional), `days` (message deletion: 0-7)

### `/unban`
Unbans a user by ID.
- **Permission**: `BAN_MEMBERS`
- **Options**: `user_id` (required)

### `/mute`
Timeouts a member (Discord native timeout).
- **Permission**: `MODERATE_MEMBERS`
- **Options**: `member` (required), `duration` (required), `reason` (optional)
- Duration examples: `10m`, `1h`, `1d`

### `/unmute`
Removes timeout from a member.
- **Permission**: `MODERATE_MEMBERS`
- **Options**: `member` (required)

### `/warn`
Warns a user and records the warning.
- **Permission**: `MODERATE_MEMBERS`
- **Options**: `user` (required), `reason` (required)
- Records warning in database; viewable via dashboard

### `/purge`
Bulk deletes messages from a channel.
- **Permission**: `MANAGE_MESSAGES`
- **Options**: `amount` (required, 1-100), `member` (optional filter)

### `/slowmode`
Sets slowmode for a channel.
- **Permission**: `MANAGE_CHANNELS`
- **Options**: `seconds` (required, 0-21600), `channel` (optional, defaults to current)
