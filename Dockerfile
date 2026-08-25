FROM --platform=linux/amd64 node:22-slim

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /Master-Bot

# Ports
EXPOSE 3000
ENV PORT=3000

# Install system dependencies
RUN apt-get update && apt-get upgrade -y -q && \
    apt-get install -y -q openssl --no-install-recommends && \
    corepack enable && \
    corepack prepare pnpm@latest --activate && \
    rm -rf /var/lib/apt/lists/*

# Copy dependency files first for layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/bot/package.json apps/bot/package.json
COPY apps/dashboard/package.json apps/dashboard/package.json
COPY packages/api/package.json packages/api/package.json
COPY packages/auth/package.json packages/auth/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/db/package.json packages/db/package.json

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY ./ ./

# Generate Prisma client and build
RUN pnpm -F @master-bot/db db:generate && \
    pnpm -r build

# If running standalone, uncomment to push schema:
# RUN pnpm -F @master-bot/db db:push

CMD ["pnpm", "-r", "start"]
