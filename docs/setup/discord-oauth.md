# Discord OAuth Setup

The dashboard uses Discord OAuth2 for authentication. You need a Discord application with OAuth2 configured.

## 1. Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** → enter a name → **Create**
3. Note the **Application ID** (this is `DISCORD_CLIENT_ID`)

## 2. Create Bot

1. Go to **Bot** → click **Add Bot**
2. Under **Token**, click **Reset Token** → copy the token (this is `DISCORD_TOKEN`)
3. Enable **Message Content Intent** under Privileged Gateway Intents
4. Enable **Server Members Intent** and **Voice State Intent**

## 3. Configure OAuth2

1. Go to **OAuth2** → note the **Client Secret** (this is `DISCORD_CLIENT_SECRET`)
2. Under **Redirects**, add:
   ```
   http://localhost:3000/api/auth/callback/discord
   ```
3. For production, add your production URL as well

## 4. Invite Bot

Go to **OAuth2 → URL Generator**:
1. Select scopes: `bot`, `identify`, `guilds`
2. Select permissions: Administrator (or specific permissions)
3. Copy the generated URL and open it in your browser

## 5. Set Environment Variables

Add to your `.env`:

```bash
DISCORD_CLIENT_ID="your_application_id"
DISCORD_CLIENT_SECRET="your_client_secret"
DISCORD_TOKEN="your_bot_token"
```

## 6. NextAuth Configuration

The dashboard uses NextAuth.js with the Discord provider. The following are auto-configured:

- `NEXTAUTH_SECRET` — random string for session encryption
- `NEXTAUTH_URL` — public URL of your dashboard (e.g., `http://localhost:3000`)
- `NEXTAUTH_URL_INTERNAL` — internal URL for server-side requests
