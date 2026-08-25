# Bot-Dashboard Integration

The bot and dashboard communicate through two channels:

## 1. tRPC (Database)

Both bot and dashboard import `@master-bot/api` and use tRPC to read/write the database directly.

```
Dashboard → tRPC → Prisma → PostgreSQL ← Prisma ← tRPC ← Bot
```

This is used for:
- Server settings (prefix, welcome, logging)
- Command toggle states
- Queue persistence
- Twitch alerts
- Warn records

## 2. Bot Live State API (REST)

The bot runs a lightweight HTTP API at `http://127.0.0.1:3001` for real-time data.

```
Dashboard → HTTP → Bot API (port 3001) → In-memory player state
```

### Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/music/queue` | GET | Current queue, now playing, voice channel |
| `/api/music/pause` | POST | Pause playback |
| `/api/music/resume` | POST | Resume playback |
| `/api/music/skip` | POST | Skip current track |
| `/api/music/previous` | POST | Play previous track |
| `/api/music/volume` | POST | Set volume (0-100) |

### Authentication

The bot API uses the `BOT_API_URL` environment variable to connect.

### Data Flow

1. User clicks **Skip** on dashboard
2. Dashboard sends `POST /api/music/skip` to bot
3. Bot skips the current track on LavaLink
4. Dashboard polls `/api/music/queue` to update UI
