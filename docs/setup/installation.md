# Installation

## 1. Clone and Install

```bash
git clone https://github.com/galnir/Master-Bot.git
cd Master-Bot
pnpm install
```

## 2. Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Open `.env` and configure the required variables. See [Environment Variables](../configuration/env-variables.md) for a complete reference.

### Minimum required values

```env
DATABASE_URL="postgresql://user:password@localhost:5432/master-bot?schema=public"
SHADOW_DB_URL="postgresql://user:password@localhost:5432/master-bot-shadow?schema=public"
DISCORD_TOKEN="your-bot-token"
DISCORD_CLIENT_ID="your-client-id"
DISCORD_CLIENT_SECRET="your-client-secret"
NEXTAUTH_SECRET="any-random-string-at-least-12-chars"
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_INVITE_URL="https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot"
```

## 3. Database Setup

### Create the database

```bash
# PostgreSQL command line
createdb master-bot
createdb master-bot-shadow
```

### Run Prisma migrations

```bash
pnpm db:push
```

This pushes the schema to your database without creating migration files. For production, use `pnpm db:migrate` instead.

See [Database Setup](database.md) for more details.

## 4. LavaLink

Download the latest LavaLink jar and create the configuration file:

```bash
# Download LavaLink 4.2.2
curl -L -o Lavalink.jar https://github.com/lavalink-devs/Lavalink/releases/download/4.2.2/Lavalink.jar

# Copy the example config
cp application.yml.example application.yml
```

See [LavaLink Setup](lavalink.md) for full configuration options.

## 5. Discord Developer Portal

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application (or use an existing one)
3. Go to **Bot** and copy the token to `DISCORD_TOKEN`
4. Go to **OAuth2** and copy the Client ID and Secret
5. Add redirect URIs:
   - `http://localhost:3000/api/auth/callback/discord`

See [Discord OAuth Setup](discord-oauth.md) for detailed instructions.

## 6. Start Everything

```bash
# Start LavaLink, Bot, and Dashboard (3 separate terminals)
java -jar Lavalink.jar     # Terminal 1
pnpm dev                   # Terminal 2 (starts bot + dashboard)
```

Or start manually in separate terminals:

```bash
# Terminal 1 — LavaLink
java -jar Lavalink.jar

# Terminal 2 — Bot + Dashboard
pnpm dev
```

The bot automatically spawns the dashboard as a child process when started with `pnpm dev`.

## 7. Invite the Bot

Generate an invite link using the `/help` command or manually:

```
https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

## Next Steps

- [Environment Variables Reference](../configuration/env-variables.md)
- [LavaLink Configuration](lavalink.md)
- [Command Reference](../commands/index.md)
