# Getting a NewsAPI Key

Required for the `/world-news` command.

## Steps

1. Go to [newsapi.org/register](https://newsapi.org/register)
2. Sign up for a free developer account
3. Fill in your name, email, and password
4. Copy your **API Key** from the dashboard or confirmation page

## Add to .env

```bash
NEWS_API="your_api_key_here"
```

## What It Enables

The `/world-news` command searches and displays top headlines from global publishers:

```
/world-news
/world-news category:technology
/world-news country:us query:ai
```

Includes interactive button pagination (`⏮ First`, `◀ Prev`, `Next ▶`, `Last ⏭`) to browse top articles, publication dates, and original article links.

## Notes

- NewsAPI developer tier is **100% free** for non-commercial and open-source projects
- Rate limit: 100 requests per day (free tier)
- Provides top headlines from major international news organizations
