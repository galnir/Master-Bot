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
```

Or via the bot (DM only):
```
/set api set twitch-client-id your_client_id
/set api set twitch-client-secret your_client_secret
```

## Notes

- IGDB game search uses the same Twitch credentials automatically
- Twitch API rate limit: 800 requests per minute (per user)
- Client credentials don't require user login
