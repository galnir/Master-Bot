# Getting Spotify API Credentials

**Optional** — only needed if LavaSrc's built-in anonymous token doesn't work.

## When Do You Need This?

LavaSrc (the LavaLink plugin for Spotify) has built-in anonymous authentication tokens. In most cases, **you don't need to provide your own credentials**.

You only need your own credentials if:
- LavaSrc's anonymous tokens stop working (rare)
- You want to be independent of LavaSrc's token rotation
- You hit rate limits with anonymous access

## Steps

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Click **Create App**
3. Fill in:
   - **App Name**: `Master-Bot Music` (or your bot name)
   - **Redirect URIs**: `http://localhost:3000/callback` (not used, but required)
   - **Which best describes how you plan to use Spotify API?**: `I'm not sure yet`
4. Click **Save**
5. Copy the **Client ID**
6. Click **View Client Secret** to reveal the **Client Secret**

## Add to LavaLink

Pass credentials as environment variables when starting LavaLink:

```bash
# Windows
set SPOTIFY_CLIENT_ID=your_id
set SPOTIFY_CLIENT_SECRET=your_secret
java -jar Lavalink.jar

# Linux / macOS
SPOTIFY_CLIENT_ID=your_id SPOTIFY_CLIENT_SECRET=your_secret java -jar Lavalink.jar
```

Or hardcode in `application.yml` (not recommended for public repos):

```yaml
plugins:
  lavasrc:
    spotify:
      clientId: "your_id"
      clientSecret: "your_secret"
```

## What It Enables

With Spotify support:
- Play Spotify track URLs directly: `/play https://open.spotify.com/track/...`
- Play Spotify playlists: `/play https://open.spotify.com/playlist/...`
- Search by Spotify URI: `/play spsearch:song name`
- Albums, artists, and playlists are loaded with track metadata
- ISRC codes are matched against SoundCloud for accurate playback
