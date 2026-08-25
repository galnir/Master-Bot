# Getting a Klipy API Key

Required for GIF commands (`/gif`, `/anime`, `/cat`, etc.).

## Steps

1. Go to [klipy.com/developers](https://klipy.com/developers)
2. Sign up or log in
3. Create a new API application
4. Copy your API key

## Add to .env

```bash
KLIPY_API="your_api_key"
```

## What It Enables

With a Klipy API key, these commands work:

| Command | Description |
|---------|-------------|
| `/gif` | Random trending GIF |
| `/anime` | Anime GIF |
| `/amongus` | Among Us GIF |
| `/cat` | Cat GIF |
| `/doggo` | Dog GIF |
| `/jojo` | JoJo GIF |
| `/gintama` | Gintama GIF |
| `/baka` | Baka anime GIF |
| `/hug` | Hug anime GIF |
| `/pat` | Pat anime GIF |
| `/slap` | Slap anime GIF |

Without an API key, these commands return "GIF feature is not configured."

## Rate Limits

Klipy API has generous rate limits for free tier. Check their documentation for current limits.
