# Dashboard Architecture

The dashboard is a **Next.js 15** app with App Router, using tRPC for API calls.

## Pages

```
app/
├── page.tsx                          # Landing page (home)
├── dashboard/
│   ├── page.tsx                      # Server selector
│   ├── [server_id]/
│   │   ├── commands/page.tsx         # Command list with search
│   │   ├── commands/[command_id]/
│   │   │   └── page.tsx             # Command detail + enable/disable
│   │   ├── commands-info/page.tsx    # Commands overview
│   │   ├── faq/page.tsx             # FAQ page
│   │   ├── queue/page.tsx           # Live music queue
│   │   └── welcome-message/
│   │       └── page.tsx             # Welcome message editor
│   └── api/
│       ├── auth/[...nextauth]/page.tsx  # NextAuth Discord OAuth
│       └── trpc/[trpc]/page.tsx         # tRPC API endpoint
└── layout.tsx                        # Root layout with providers
```

## Authentication

- **NextAuth.js 5** with Discord OAuth provider
- Session contains: `user.id`, `user.name`, `user.image`
- Dashboard checks `guild.owner_id === user.id` for admin access

## Live State Integration

The dashboard polls the bot's live state API for real-time data:

- **Queue page** — polls `/api/music/queue` every 3 seconds
- **Now playing** — shows current track, position, progress bar
- **Member counts** — fetched from Discord API via bot

## tRPC Routers

Shared between bot and dashboard:

- **guild** — Server settings (prefix, welcome, logging, autorole)
- **songRequest** — Queue persistence (add/remove/clear)
- **twitch** — Stream alerts (add/remove/toggle)
- **command** — Per-server command enable/disable
- **warn** — User warnings (add/count/list/remove)
- **musicState** — Live player state (from bot API)
