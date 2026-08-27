# Contributing

Contributions are welcome! This guide covers the development workflow.

## Prerequisites

- Node.js 22+
- pnpm 10+
- PostgreSQL 16+
- Redis 8+
- Java 17 (for LavaLink)

See [Prerequisites](setup/prerequisites.md) for detailed setup.

## Development Setup

```bash
# Clone and install
git clone https://github.com/galnir/Master-Bot.git
cd Master-Bot
pnpm install

# Configure
cp .env.example .env
# Edit .env with your tokens

# Start development
pnpm dev
```

## Project Structure

```
Master-Bot/
├── apps/bot/
│   ├── scripts/         # Bot build & script copy utilities
│   └── src/
│       ├── commands/    # Slash commands
│       ├── listeners/   # Gateway event listeners
│       ├── preconditions/ # Command preconditions
│       ├── lib/         # Shared utilities
│       └── index.ts     # Bot entry point
├── apps/dashboard/      # Next.js dashboard
├── packages/api/        # tRPC routers
├── packages/db/         # Prisma schema
├── scripts/             # Root process launchers & service management scripts
└── docs/                # Documentation
```

## Adding a Command

1. Create a new file in the appropriate category under `apps/bot/src/commands/{category}/`
2. Use the command template:

```typescript
import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';

@ApplyOptions<Command.Options>({
  name: 'mycommand',
  description: 'Does something cool',
  preconditions: ['GuildOnly']
})
export class MyCommandCommand extends Command {
  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand(builder =>
      builder
        .setName(this.name)
        .setDescription(this.description)
        .addStringOption(option =>
          option.setName('input').setDescription('Input').setRequired(true)
        )
    );
  }

  public override async chatInputRun(
    interaction: Command.ChatInputCommandInteraction
  ) {
    const input = interaction.options.getString('input', true);
    return interaction.reply({ content: `You said: ${input}` });
  }
}
```

3. The command auto-registers with the Sapphire framework

## Code Style

- TypeScript strict mode
- Use `@sapphire/decorators` for command options
- Import from `@sapphire/framework` for base classes
- Use `container.client` for accessing bot services
- Follow existing patterns in the codebase

## Build and Verify

```bash
pnpm build        # Build all packages
pnpm lint         # Run ESLint
pnpm typecheck    # Run TypeScript compiler
```

## Adding a tRPC Router

1. Create a new file in `packages/api/src/routers/`
2. Define procedures with `publicProcedure`
3. Register in `packages/api/src/routers/index.ts` AND `packages/api/src/root.ts`

```typescript
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';

export const myRouter = router({
  get: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.myModel.findMany();
  }),
});
```

## PR Guidelines

1. Create a feature branch from `main`
2. Make your changes
3. Run `pnpm build` to verify
4. Submit a PR with a clear description
5. Link any related issues
