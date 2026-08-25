# Database Setup

Master-Bot uses PostgreSQL via Prisma ORM.

## 1. Install PostgreSQL

Download from [postgresql.org](https://www.postgresql.org/download/) or use Docker:

```bash
docker run -d --name master-bot-db -p 5432:5432 -e POSTGRES_PASSWORD=password -e POSTGRES_USER=masterbot -e POSTGRES_DB=master_bot postgres:16
```

## 2. Create Database

```sql
-- Connect to PostgreSQL and create the database
CREATE DATABASE master_bot;
CREATE DATABASE master_bot_shadow;  -- for shadow DB migrations
```

## 3. Configure Environment

Add to your `.env`:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/master_bot?schema=public"
SHADOW_DB_URL="postgresql://user:password@localhost:5432/master_bot_shadow?schema=public"
```

## 4. Run Migrations

```bash
# From the repo root
pnpm db:generate    # Generate Prisma client
pnpm db:push        # Push schema to database
```

## 5. Verify

```bash
pnpm db:studio      # Opens Prisma Studio in browser
```

## Schema

The database has the following models:
- **Guild** — per-server settings (prefix, welcome, logging, autorole, etc.)
- **SongRequest** — queue persistence across bot restarts
- **Twitch** — stream alert configurations
- **Command** — per-server command toggle states
- **Warn** — user warning records
- **User** — user profile data
