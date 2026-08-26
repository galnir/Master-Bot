# Getting a YouTube Data API Key

Optional — enables YouTube search (`ytsearch`) and track resolution alongside the default SoundCloud search engine.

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

## What It Enables

With `YOUTUBE_API_KEY` configured:
- Enables optional YouTube search (`ytsearch`) for song titles
- Enables explicit YouTube URLs and playlist resolution
- Provides fallback resolution for music metadata

## Notes

- Google Cloud provides 10,000 free units per day for YouTube Data API v3
- SoundCloud remains the primary default search engine out of the box
