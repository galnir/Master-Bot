# Getting a YouTube Data API Key

Optional — provides YouTube search metadata for bot commands (e.g., video titles, thumbnails). YouTube is already the default search engine via the youtube-plugin; this key adds extra metadata capabilities.

## Steps

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing project)
3. Navigate to **APIs & Services > Library**
4. Search for **YouTube Data API v3** and click **Enable**
5. Go to **APIs & Services > Credentials**
6. Click **+ Create Credentials > API Key**
7. Copy your generated **API Key**

## Add to .env

```bash
YOUTUBE_API_KEY="your_api_key_here"
```

Or via the bot (DM only):
```
/set api set youtube-api-key your_api_key_here
```

## What It Enables

With `YOUTUBE_API_KEY` configured:
- Provides additional YouTube search metadata (video titles, thumbnails)
- Enhances music command responses with richer metadata

## Notes

- Google Cloud provides 10,000 free units per day for YouTube Data API v3
- YouTube is already the default search engine via the youtube-plugin — this key is optional extra metadata
- YouTube OAuth refresh token is set separately via `/set api youtube-oauth`
