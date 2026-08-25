# Administration Commands

Administrative commands — server owner or admin only.

## Commands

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
