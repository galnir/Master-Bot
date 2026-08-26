# Other Commands

This page documents miscellaneous and utility slash commands in **Master-Bot**.

## Commands

### `/help`
Display interactive help menu and command documentation categorized by feature area.

- **Options**:
  - `command` (optional string): Select a specific command to view detailed syntax and usage parameters.
- **Permissions**: None (Available to all users)

---

### `/world-news`
Fetch and browse live headlines from major global news publishers powered by NewsAPI.org.

- **Options**:
  - `category` (optional dropdown): `general`, `business`, `technology`, `entertainment`, `sports`, `science`, `health`
  - `country` (optional dropdown): `us`, `gb`, `ca`, `au`, `de`, `fr`, `in`, `jp`, `br`
  - `query` (optional text search): Custom topic or keyword search
- **Permissions**: None (Available to all users)
- **Features**: Interactive button pagination (`⏮ First`, `◀ Prev`, `Next ▶`, `Last ⏭`) with rich embed preview images and publication timestamps.
- **Prerequisites**: Requires `NEWS_API` in `.env`.
