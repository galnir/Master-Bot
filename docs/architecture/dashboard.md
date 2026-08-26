# Dashboard Architecture

The dashboard is a **Next.js 15** app with App Router, using tRPC for API calls.

## Pages

```
app/
├── page.tsx                          # Landing page (home)
├── dashboard/
│   ├── page.tsx                      # Server selector
│   ├── logs/page.tsx                 # Console logs (bot owner-only)
│   ├── [server_id]/
│   │   ├── page.tsx                  # Server overview
│   │   ├── commands/page.tsx         # Command list with search
│   │   ├── commands/[command_id]/
│   │   │   └── page.tsx             # Command detail + enable/disable
│   │   ├── commands-info/page.tsx    # Commands overview
│   │   ├── faq/page.tsx             # FAQ page
│   │   ├── queue/page.tsx           # Live music queue
│   │   └── welcome-message/
│   │       └── page.tsx             # Welcome message editor
│   └── api/
│       ├── auth/[...nextauth]/route.ts  # NextAuth Discord OAuth
│       └── trpc/[trpc]/route.ts         # tRPC API endpoint
└── layout.tsx                        # Root layout with providers
```

## Authentication

- **NextAuth.js 5** with Discord OAuth provider
- Session contains: `user.id`, `user.discordId`, `user.name`, `user.image`
- Dashboard checks `guild.owner_id === user.id` for admin access
- Console logs page checks if logged-in user is the bot owner (via `/api/bot/owner`)

## Console Logs Page

Bot owner-only page at `/dashboard/logs` (accessible from header dropdown):
- Service selector sidebar (LavaLink, Bot, Dashboard, TSC)
- Winston daily rotate log history (last 7 days)
- Auto-refresh toggle (every 5 seconds)
- Search/filter within logs
- Download full log files
- Bot status card (guild count, memory, LavaLink/Redis/Twitch state)

Data flows: Dashboard → tRPC `logs` router → Bot API (`/api/bot/logs`) → filesystem

## Live State Integration

The dashboard polls the bot's live state API for real-time data:

- **Queue page** — polls bot API every 3 seconds
- **Now playing** — shows current track, position, progress bar
- **Member counts** — fetched from Discord API via bot

## Performance Optimizations

- **Server Layout Caching**: `app/dashboard/[server_id]/layout.tsx` caches Discord API user guild permission lookups (`next: { revalidate: 60 }`) to prevent blocking Discord HTTP requests on every internal page navigation.
- **Parallel Data Fetching**: Server-side layout parallelizes `auth()` session validation and `prisma.guild.findUnique` lookups using `Promise.all` for sub-50ms render times.
- **Internal SSR Resolvers**: Dashboard SSR uses `NEXTAUTH_URL_INTERNAL` (default `http://localhost:3000`) for tRPC context creation during local rendering.

## tRPC Routers

Shared between bot and dashboard:

- **guild** — Server settings (prefix, welcome, logging, autorole)
- **queue** — Queue persistence (add/remove/clear, dashboard commands)
- **twitch** — Stream alerts (add/remove/toggle)
- **command** — Per-server command enable/disable
- **warn** — User warnings (add/count/list/remove)
- **logs** — Console log files (owner-only, proxies to bot API)
