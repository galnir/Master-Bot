# LavaLink Configuration

This page documents the `application.yml` configuration for LavaLink 4.2.2.

See [application.yml.example](../../application.yml.example) for the full configuration file.

## Server Settings

```yaml
server:
  port: 2333          # LavaLink HTTP/WebSocket port
  address: 0.0.0.0    # Bind address (0.0.0.0 for all interfaces)
```

## LavaLink Core

```yaml
lavalink:
  server:
    password: "youshallnotpass"   # Must match LAVA_PASS in .env
    sources:
      youtube: false              # Disabled — using youtube-plugin instead
      soundcloud: true
      bandcamp: true
      vimeo: true
      nico: true
      http: true
      local: false
    filters:
      volume: true
      equalizer: true
      karaoke: true
      timescale: true
      tremolo: true
      vibrato: true
      distortion: true
      rotation: true
      channelMix: true
      lowPass: true
    playersTimeout: 300000       # 5 minutes — evict idle players
```

## Plugins

### YouTube Plugin

```yaml
plugins:
  - dependency: "dev.lavalink.youtube:youtube-plugin:1.18.2"
    snapshot: false

plugins:
  youtube:
    enabled: true
    allowSearch: true
    allowDirectVideoIds: true
    allowDirectPlaylistIds: true
    clients:
      - MUSIC            # Default client
      - ANDROID_VR       # Mobile fallback
      - WEB              # Web client
      - WEBEMBEDDED      # Embed fallback
```

### LavaSrc (Spotify Support)

```yaml
  - dependency: "com.github.topi314.lavasrc:lavasrc-plugin:4.8.3"
    snapshot: false

plugins:
  lavasrc:
    providers:
      - "scsearch:\"%ISRC%\""     # Match by ISRC code on SoundCloud
      - "scsearch:%QUERY%"         # Fallback to SoundCloud name search
    sources:
      spotify: true
    spotify:
      clientId: "${SPOTIFY_CLIENT_ID}"       # From env var
      clientSecret: "${SPOTIFY_CLIENT_SECRET}"
      countryCode: "US"
      playlistLoadLimit: 6    # 6 pages × 100 tracks = 600 max
      albumLoadLimit: 6       # 6 pages × 50 tracks = 300 max
      resolveArtistsInSearch: true
```

## Logging

```yaml
logging:
  level:
    root: INFO
    lavalink: INFO
```

## Troubleshooting

### Plugin not loading
- Ensure the dependency string is exact (version, group, artifact)
- Check LavaLink logs for `ClassNotFoundException`

### Spotify tracks not found
- Verify credentials are set as environment variables
- Check LavaLink logs for `401 Unauthorized`

### YouTube age-restricted content fails
- The YouTube plugin handles most age restrictions via client rotation
- For content that still fails, you may need Google OAuth credentials
