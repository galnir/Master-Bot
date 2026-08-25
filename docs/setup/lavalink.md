# LavaLink Setup

LavaLink is a standalone audio server that handles music playback. Master-Bot requires LavaLink 4.2.2.

## Prerequisites

- **Java 17** — [Eclipse Temurin JDK 17](https://adoptium.net/temurin/releases/?version=17) (recommended)
- **Node.js 22+** and **pnpm 10+**
- **PostgreSQL 16+** and **Redis 8+**

## 1. Download LavaLink

Download the LavaLink 4.2.2 jar from the [LavaLink releases page](https://github.com/lavalink-devs/LavaLink/releases/tag/4.2.2):

```bash
# Windows (PowerShell)
Invoke-WebRequest -Uri "https://github.com/lavalink-devs/LavaLink/releases/download/4.2.2/Lavalink.jar" -OutFile "Lavalink.jar"

# Linux / macOS
curl -LO https://github.com/lavalink-devs/LavaLink/releases/download/4.2.2/Lavalink.jar
```

## 2. Configure LavaLink

Copy the example configuration to the same directory as `Lavalink.jar`:

```bash
# Copy the example config from the repo
cp /path/to/Master-Bot/application.yml.example /path/to/LavaLink/application.yml
```

Edit `application.yml` and fill in:
- Your **LavaLink password** (must match `LAVA_PASS` in your `.env`)
- **Spotify credentials** (optional — LavaSrc has built-in anonymous tokens, but you can provide your own if they stop working)

### Spotify Credentials (Optional)

If LavaSrc's built-in anonymous token doesn't work, provide your own:

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create an app and copy the Client ID and Client Secret
3. Pass them as environment variables when starting LavaLink:

```bash
# Windows
set SPOTIFY_CLIENT_ID=your_id
set SPOTIFY_CLIENT_SECRET=your_secret
java -jar Lavalink.jar

# Linux / macOS
SPOTIFY_CLIENT_ID=your_id SPOTIFY_CLIENT_SECRET=your_secret java -jar Lavalink.jar
```

Or hardcode them directly in `application.yml` (not recommended for public repos).

## 3. Start LavaLink

```bash
# Windows (set JAVA_HOME if needed)
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.20.8-hotspot
java -jar Lavalink.jar

# Linux / macOS
export JAVA_HOME=/usr/lib/jvm/temurin-17-jdk
java -jar Lavalink.jar
```

LavaLink runs on port **2333** by default.

## 4. Verify

Check that LavaLink is running:

```bash
curl http://localhost:2333/version
# Should return: {"semver":"4.2.2","major":4,"minor":2,"patch":2,"preRelease":null,"buildMetadata":null,"version":"4.2.2"}
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `ClassNotFoundException` | Java version too old — install JDK 17 |
| Connection refused | LavaLink not running or wrong port |
| Spotify tracks fail | Check `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` env vars |
| YouTube tracks fail | Ensure `youtube-plugin:1.18.2` is in `application.yml` |
