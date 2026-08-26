# Docker Setup Guide

This guide provides instructions for deploying **Master-Bot**, PostgreSQL, Redis, and LavaLink using Docker and Docker Compose.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/macOS) or Docker Engine + Docker Compose plugin (Linux)
- A registered Discord Application with Bot Token (see [Discord OAuth Setup](discord-oauth.md))

## Architecture

Using Docker Compose launches all services in an isolated virtual container network:

| Container | Service | Port | Description |
|-----------|---------|------|-------------|
| `master-bot-db` | PostgreSQL 16 | 5432 | Primary database for bot settings, guild queues, and dashboard authentication |
| `master-bot-redis` | Redis 7 | 6379 | In-memory cache for live queue persistence |
| `master-bot-lavalink` | LavaLink 4.2.2 | 2333 | Audio routing and streaming server |
| `master-bot-app` | Master-Bot Monorepo | 3000 / 3001 | Web Dashboard (3000) and Bot Live State API (3001) |

---

## Steps

### 1. Prepare Environment Variables

Copy the sample Docker environment file:

```bash
cp docker.env.example .env
```

Edit `.env` and configure your credentials:

```bash
# Discord Credentials (Required)
DISCORD_TOKEN="your_bot_token"
DISCORD_CLIENT_ID="your_client_id"
DISCORD_CLIENT_SECRET="your_client_secret"

# NextAuth Secret & URL
NEXTAUTH_SECRET="generate_a_random_32_character_string"
NEXTAUTH_URL="http://localhost:3000"

# Optional API Keys
NEWS_API=""
YOUTUBE_API_KEY=""
GENIUS_API=""
KLIPY_API=""
TWITCH_CLIENT_ID=""
TWITCH_CLIENT_SECRET=""
```

---

### 2. Start Services

Run Docker Compose to build and start all containers in detached mode:

```bash
docker compose up -d
```

---

### 3. Verify Container Status

Check that all containers are healthy and running:

```bash
docker compose ps
```

To view live container logs:

```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f bot
docker compose logs -f lavalink
```

---

### 4. Database Migrations

Run Prisma migrations inside the running bot container:

```bash
docker compose exec bot pnpm db:deploy
```

---

## Service Endpoints

Once all containers are running:
- **Web Dashboard**: [http://localhost:3000](http://localhost:3000)
- **Bot API**: [http://localhost:3001](http://localhost:3001)
- **LavaLink Server**: `http://localhost:2333` (Password: `youshallnotpass`)

---

## Stopping Services

To stop containers without deleting data volumes:

```bash
docker compose stop
```

To tear down containers and network:

```bash
docker compose down
```

> [!WARNING]
> Running `docker compose down -v` will permanently delete all stored PostgreSQL data and Redis caches.
