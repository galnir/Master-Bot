# Database Schema

Master-Bot uses **Prisma ORM** with PostgreSQL.

## Models

### Guild

Per-server settings.

```prisma
model Guild {
  id              String  @id  // Discord guild ID
  name            String
  prefix          String  @default("!")
  welcomeMessage  String?
  welcomeChannel  String?
  loggingChannel  String?
  loggingEnabled  Boolean @default(false)
  autorole        String? // Role ID for auto-role on join
  commands        Command[]
  songs           SongRequest[]
  twitch          Twitch[]
  warns           Warn[]
}
```

### Command

Per-server command toggle state.

```prisma
model Command {
  id        String  @id  @default(cuid())
  guildId   String
  name      String
  disabled  Boolean @default(false)
  guild     Guild   @relation(fields: [guildId], references: [Guild.id])
}
```

### SongRequest

Queue persistence — tracks survive bot restarts.

```prisma
model SongRequest {
  id        String  @id  @default(cuid())
  guildId   String
  title     String
  url       String
  duration  Int
  thumbnail String?
  requestedBy String
  guild     Guild   @relation(fields: [guildId], references: [Guild.id])
}
```

### Twitch

Stream alert configurations.

```prisma
model Twitch {
  id            String  @id  @default(cuid())
  guildId       String
  channelId     String  // Discord channel to send alerts
  twitchUserId  String  // Twitch user ID to monitor
  twitchUserName String
  enabled       Boolean @default(true)
  guild         Guild   @relation(fields: [guildId], references: [Guild.id])
}
```

### Warn

User warning records.

```prisma
model Warn {
  id        String  @id  @default(cuid())
  guildId   String
  userId    String  // Discord user ID
  reason    String
  modId     String  // Moderator who issued warning
  createdAt DateTime @default(now())
  guild     Guild   @relation(fields: [guildId], references: [Guild.id])
}
```

## Migrations

```bash
# Push schema changes to database
pnpm db:push

# Generate Prisma client
pnpm db:generate

# Open Prisma Studio
pnpm db:studio
```
