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
      youtube: false              # Disabled — built-in source broken, use youtube-plugin instead
      soundcloud: false           # Disabled — public API only returns 30s preview clips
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
    bufferDurationMs: 400       # 400ms opus packet buffer for Discord voice gateway
    frameBufferDurationMs: 10000 # 10s audio frame buffer for smooth stream playback
    opusEncodingQuality: 10     # Max Opus quality
    resamplingQuality: HIGH     # High resampling fidelity
    trackStuckThresholdMs: 30000 # 30s threshold before marking stream stuck
    playersTimeout: 0           # Disabled server-side player eviction
```

## Plugins

### YouTube Plugin (youtube-plugin)

```yaml
plugins:
  youtube:
    clients:
      - TV              # Only OAuth-compatible client
      - WEB
      - WEBEMBEDDED
      - ANDROID_VR
    oauth:
      enabled: true
      # Set via `/set api youtube-oauth` — device flow on LavaLink start
    cipherUrl: "https://cipher.kikkia.dev/"
```

### LavaSrc (Spotify & YouTube Resolution)

```yaml
  - dependency: "com.github.topi314.lavasrc:lavasrc-plugin:4.8.3"
    snapshot: false

plugins:
  lavasrc:
    providers:
      - "ytsearch:\"%ISRC%\""     # Match by ISRC code on YouTube
      - "ytsearch:%QUERY%"         # Fallback to YouTube name search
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

### YouTube tracks not playing
- Ensure YouTube OAuth is configured (`/set api youtube-oauth` in DM)
- Check LavaLink logs for device code prompt
- Verify cipherUrl is accessible from LavaLink server
