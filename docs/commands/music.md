# Music Commands

Music commands — play, queue, search, filters, and Spotify support.

## Playback

| Command | Description | Permission |
|---------|-------------|------------|
| `/play` | Play a song or playlist (URL or search query) | — |
| `/playnow` | Force play a song immediately (skips queue) | DJ |
| `/pause` | Pause playback | DJ |
| `/resume` | Resume playback | DJ |
| `/skip` | Skip current track | DJ |
| `/previous` | Play previous track | DJ |
| `/stop` | Stop playback and clear queue | DJ |
| `/disconnect` | Disconnect from voice channel | — |

## Queue

| Command | Description | Permission |
|---------|-------------|------------|
| `/queue` | Show current queue | — |
| `/remove` | Remove a track by position | DJ |
| `/clear` | Clear the entire queue | DJ |
| `/shuffle` | Shuffle the queue | DJ |
| `/loop` | Toggle loop mode (off/track/queue) | DJ |
| `/move` | Move a track to a new position | DJ |

## Info

| Command | Description | Permission |
|---------|-------------|------------|
| `/nowplaying` | Show current track info | — |
| `/lyrics` | Get lyrics for a song | — |

## Filters

| Command | Description | Permission |
|---------|-------------|------------|
| `/bassboost` | Toggle bass boost filter | DJ |
| `/nightcore` | Toggle nightcore filter | DJ |
| `/vaporwave` | Toggle vaporwave filter | DJ |
| `/8d` | Toggle 8D audio filter | DJ |
| `/slowed` | Toggle slowed + reverb | DJ |
| `/resetfilters` | Reset all audio filters | DJ |

## Search

| Command | Description | Permission |
|---------|-------------|------------|
| `/search` | Search SoundCloud with preview | — |
| `/spotify` | Search Spotify directly | — |
| `/soundcloud` | Search SoundCloud | — |

## Supported Sources

- **SoundCloud** — default search engine (`scsearch`) & track resolver
- **YouTube** — optional search engine (`ytsearch`), enabled when `YOUTUBE_API_KEY` is provided in `.env`
- **Spotify** — via LavaSrc plugin (URLs, URIs, search)
- **Bandcamp, Vimeo, Nico** — built-in
- **HTTP URLs** — direct audio file links

## Spotify Support

Play Spotify tracks, albums, and playlists via LavaSrc plugin:

```
/play https://open.spotify.com/track/abc123
/play https://open.spotify.com/playlist/xyz789
/play spsearch:never gonna give you up
```

LavaSrc resolves Spotify metadata to SoundCloud (`scsearch:`) for reliable audio playback without video login restrictions.
