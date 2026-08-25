# Getting Twitch API Credentials

Required for stream alerts and IGDB game search.

## Steps

1. Go to [dev.twitch.tv/console/apps](https://dev.twitch.tv/console/apps)
2. Click **Register Your Application**
3. Fill in:
   - **Name**: `Master-Bot` (or your bot name)
   - **OAuth Redirect URLs**: `http://localhost` (not used, but required)
   - **Category**: `Game Integration`
4. Click **Create**
5. Copy the **Client ID**
6. Click **New Secret** to generate a **Client Secret**

## Add to .env

```bash
TWITCH_CLIENT_ID="your_client_id"
TWITCH_CLIENT_SECRET="your_client_secret"
IGDB_CLIENT_ID="your_client_id"         # Same as TWITCH_CLIENT_ID
IGDB_CLIENT_SECRET="your_client_secret" # Same as TWITCH_CLIENT_SECRET
```

## Notes

- IGDB uses Twitch OAuth for authentication — same credentials
- Twitch API rate limit: 800 requests per minute (per user)
- Client credentials don't require user login
