# Redis Setup

Redis is used for queue persistence (survives bot restarts) and caching.

## 1. Install Redis

Download from [redis.io](https://redis.io/download) or use Docker:

```bash
docker run -d --name master-bot-redis -p 6379:6379 redis:8
```

## 2. Configure Environment

Add to your `.env`:

```bash
REDIS_HOST="localhost"
REDIS_PORT=6379
REDIS_PASSWORD=""
REDIS_DB=0
```

## 3. Verify

```bash
redis-cli ping
# Should return: PONG
```

## What Uses Redis

- **Music queue persistence** — tracks survive bot restarts
- **Lavalink session data** — player state caching
- **Future caching** — API response caching, rate limiting
