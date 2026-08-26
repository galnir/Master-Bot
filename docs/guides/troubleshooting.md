# Troubleshooting & FAQ Guide

This guide provides solutions for common issues, runtime errors, and configuration problems when deploying or running **Master-Bot**.

---

## Database Issues

### 1. `PrismaClientInitializationError: Can't reach database server`
- **Cause**: PostgreSQL is not running or credentials in `DATABASE_URL` are incorrect.
- **Solution**:
  1. Check PostgreSQL service status: `pg_isready` or check Docker container `master-bot-db`.
  2. Verify `DATABASE_URL` in `.env` matches your database host, port, username, password, and database name.

### 2. `P2002: Unique constraint failed`
- **Cause**: Attempting to insert a duplicate record for a unique field (e.g. guild ID or user ID).
- **Solution**: Run `pnpm db:push` or reset your local dev database if running in development mode.

---

## Music & LavaLink Issues

### 1. `Connection refused` when invoking music commands
- **Cause**: LavaLink audio server is not running on port 2333.
- **Solution**:
  1. Ensure Java 17+ is installed.
  2. Start LavaLink: `java -jar Lavalink.jar`.
  3. Verify `LAVA_HOST` and `LAVA_PORT` in `.env` match your LavaLink server address.

### 2. Music plays with no sound or disconnects instantly
- **Cause**: Missing Discord Voice permissions or voice gateway handshake timeout.
- **Solution**:
  1. Verify the bot has **Connect**, **Speak**, and **Use Voice Activity** permissions in the voice channel.
  2. Check firewall rules for outgoing UDP traffic on ports 50000–65535.

---

## Dashboard & Auth Issues

### 1. `OAuthCallbackError` on Dashboard Login
- **Cause**: Discord OAuth Redirect URI mismatch.
- **Solution**:
  1. Go to [Discord Developer Portal](https://discord.com/developers/applications).
  2. Under **OAuth2 > Redirects**, ensure `http://localhost:3000/api/auth/callback/discord` is added.
  3. Verify `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `NEXTAUTH_SECRET` in `.env`.

### 2. Dashboard displays `Offline` for Bot Status
- **Cause**: Bot Live State API (port 3001) is inaccessible.
- **Solution**:
  1. Ensure `@master-bot/bot` is running.
  2. Check `BOT_API_URL` and `BOT_API_SECRET` in `.env`.

---

## Common Commands & Fixes

```bash
# Verify monorepo build status
pnpm build

# Reset database schema in development
pnpm db:push

# Clear Turbo cache and rebuild
pnpm clean && pnpm build
```
