# Getting a Genius API Key

Required for the `/lyrics` command.

## Steps

1. Go to [genius.com/api-clients/new](https://genius.com/api-clients/new)
2. Sign up or log in
3. Fill in:
   - **App Name**: `Master-Bot` (or your bot name)
   - **App URL**: `http://localhost:3000` (or your bot's URL)
4. Click **Create API Client**
5. Copy the **Access Token**

## Add to .env

```bash
GENIUS_API="your_access_token"
```

## What It Enables

The `/lyrics` command searches for song lyrics via Genius:

```
/lyrics never gonna give you up
```

Returns the song title, artist, and a link to the full lyrics page on Genius.

## Notes

- Genius API is free for non-commercial use
- Rate limit: 1000 requests per day (free tier)
- Lyrics are linked, not reproduced (respects copyright)
