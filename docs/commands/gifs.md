# GIF Commands

GIF commands powered by the [Klipy API](https://klipy.com).

## Commands

| Command | Description | Search Query |
|---------|-------------|--------------|
| `/gif` | Random trending GIF | _(trending)_ |
| `/anime` | Random anime GIF | `anime` |
| `/amongus` | Random Among Us GIF | `among us` |
| `/cat` | Random cat GIF | `cat cute` |
| `/doggo` | Random dog GIF | `dog` |
| `/jojo` | Random JoJo GIF | `jojo bizarre adventure` |
| `/gintama` | Random Gintama GIF | `gintama` |
| `/baka` | Random baka anime GIF | `baka anime` |
| `/hug` | Random hug anime GIF | `hug anime` |
| `/pat` | Random pat anime GIF | `pat anime` |
| `/slap` | Random slap anime GIF | `slap anime` |

## Setup

Get a Klipy API key from [klipy.com/developers](https://klipy.com/developers) and add to your `.env`:

```bash
KLIPY_API="your_api_key"
```

Without an API key, GIF commands return "GIF feature is not configured."

## Technical Details

All GIF commands use the shared `lib/klipy.ts` helper:
- `searchGifs(query)` — search for GIFs by keyword
- `trendingGifs()` — get trending GIFs
- Returns a random GIF URL from the results (optimized for Discord embeds)
