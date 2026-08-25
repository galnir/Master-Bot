# Raspberry Pi Setup

Run Master-Bot on a Raspberry Pi for a low-cost, always-on setup.

## Requirements

- Raspberry Pi 4 (4GB+ RAM recommended) or Pi 5
- Raspberry Pi OS (64-bit) or Ubuntu Server
- Java 17 (for LavaLink)
- PostgreSQL 16+
- Redis 8+
- Node.js 22+
- pnpm 10+

## Installation

### 1. System Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Java 17
sudo apt install openjdk-17-jdk -y

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y
sudo systemctl enable postgresql

# Install Redis
sudo apt install redis-server -y
sudo systemctl enable redis-server
```

### 2. Install Node.js

```bash
# Using nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
nvm install 22
nvm use 22

# Install pnpm
corepack enable
corepack prepare pnpm@latest --activate
```

### 3. Clone and Install

```bash
git clone https://github.com/galnir/Master-Bot.git
cd Master-Bot
pnpm install
```

### 4. Configure

```bash
cp .env.example .env
cp application.yml.example Lavalink/application.yml
# Edit .env with your tokens
```

### 5. Start Services

```bash
# Start LavaLink
cd Lavalink
java -jar Lavalink.jar &

# Start the bot
cd ..
pnpm start
```

## Performance Tips

- Use a **microSD card with A2 rating** or boot from USB SSD
- Increase swap space if using Pi 4 with 4GB RAM:
  ```bash
  sudo dphys-swapfile swapoff
  sudo sed -i 's/CONF_SWAPSIZE=.*/CONF_SWAPSIZE=2048/' /etc/dphys-swapfile
  sudo dphys-swapfile setup
  sudo dphys-swapfile swapon
  ```
- Consider running PostgreSQL on a separate machine for heavy usage
- Use `--max-old-space-size=2048` for Node.js if memory is tight

## Running as a Service

Create systemd service files for auto-start:

```ini
# /etc/systemd/system/lavalink.service
[Unit]
Description=LavaLink
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/Master-Bot/Lavalink
ExecStart=/usr/bin/java -jar Lavalink.jar
Restart=always

[Install]
WantedBy=multi-user.target
```

```ini
# /etc/systemd/system/masterbot.service
[Unit]
Description=Master-Bot
After=network.target lavalink.service

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/Master-Bot
ExecStart=/home/pi/.nvm/versions/node/v22.x.x/bin/pnpm start
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable lavalink masterbot
sudo systemctl start lavalink masterbot
```
