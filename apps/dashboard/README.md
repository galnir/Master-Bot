# Master-Bot Dashboard

Web dashboard for Master-Bot built with Next.js 15, React 19, tRPC, Prisma, and Tailwind CSS.

## Tech Stack

- [Next.js 15](https://nextjs.org) (App Router)
- [React 19](https://react.dev)
- [NextAuth.js v5](https://next-auth.js.org) (Discord OAuth)
- [tRPC](https://trpc.io) (type-safe API)
- [Prisma](https://prisma.io) (database ORM)
- [Tailwind CSS](https://tailwindcss.com)
- [Radix UI](https://www.radix-ui.com) (accessible components)

## Features

- Discord OAuth login
- Server selector showing all guilds the user has access to
- Permission-based access (Manage Server or Administrator required for management)
- Guild overview with stats (volume, welcome messages, disabled commands, etc.)
- Command management (enable/disable bot commands per server)
- Welcome message configuration
- Voice Channel Hub management (Join-to-Create temporary voice channels)
- System Logs viewer (live logs for LavaLink, bot, and dashboard)
- Music queue management (view, skip, remove, reorder tracks)
- Command reference and FAQ pages

## Development

The dashboard is automatically started by the bot process. To run it standalone:

```bash
pnpm dev
```

This starts the Next.js dev server on port 3000.

## Environment Variables

See the root `.env.example` for the full list of required variables.
