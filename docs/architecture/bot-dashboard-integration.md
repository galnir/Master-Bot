# Bot-Dashboard Integration

The bot and dashboard communicate through two channels:

## 1. tRPC (Database)

Both bot and dashboard import `@master-bot/api` and use tRPC to read/write the database directly.

```
Dashboard → tRPC → Prisma → PostgreSQL ← Prisma ← tRPC ← Bot
```

This is used for:
- Server settings (prefix, welcome, logging, autorole)
- Command toggle states
- Queue persistence and dashboard queue commands
- Twitch alerts
- Warn records
- Console log access (owner-only, proxies to bot API)

## 2. Bot API (REST)

The bot runs a modular HTTP API at `http://127.0.0.1:3001` for real-time data and owner-only endpoints.

```
Dashboard → HTTP → Bot API (port 3001) → In-memory state / filesystem
```

### Public Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/bot/health` | GET | Uptime, memory, node version |
| `/api/bot/owner` | GET | Bot owner ID + team members |
| `/api/bot/guilds` | GET | All guilds in bot cache |
| `/api/bot/guild/:id` | GET | Single guild info |
| `/api/bot/guild/:id/player` | GET | Player state (paused, volume, current track) |
| `/api/bot/guild/:id/queue` | GET | Queue contents |

### Owner-Only Endpoints

Require `Authorization: Bearer <BOT_API_SECRET>` header + `X-User-Id` header:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/bot/status` | GET | Full bot status (LavaLink, Redis, Twitch, memory) |
| `/api/bot/logs` | GET | List available log files |
| `/api/bot/logs/:service` | GET | Log file content (supports `?lines=&offset=`) |

### Authentication

- **Shared secret**: `BOT_API_SECRET` environment variable (same value in bot and dashboard `.env`)
- **Owner verification**: Bot fetches application info from Discord at startup via `/oauth2/applications/@me`
  - Single-owner apps: uses `owner.id`
  - Team apps: uses `team.owner_user_id` + all team members with `permissions: ["*"]`
- Dashboard tRPC `logs` router passes the secret and user's Discord ID to the bot API

### Data Flow

**Queue page:**
1. User clicks **Skip** on dashboard
2. Dashboard creates a queue command via tRPC
3. Bot polls tRPC every 2 seconds, executes the command on LavaLink
4. Dashboard polls bot API `/guild/:id/queue` to update UI

**Console logs:**
1. Owner visits `/dashboard/logs`
2. Dashboard calls tRPC `logs.listFiles` → bot API `/logs` → returns file list
3. Owner selects a service → tRPC `logs.getContent` → bot API `/logs/:service` → returns content
4. Auto-refresh polls every 5 seconds
