# Prerequisites

Master-Bot requires the following software to be installed on your system.

## Required

| Software | Version | Purpose |
|----------|---------|---------|
| [Node.js](https://nodejs.org/en/download/) | >= 20.0.0 | Runtime |
| [pnpm](https://pnpm.io/installation) | Latest | Package manager |
| [Java](https://www.azul.com/downloads/?package=jdk#download-openjdk) | 17 | LavaLink audio server |
| [PostgreSQL](https://www.postgresql.org/download/) | 14+ | Database |
| [Redis](https://redis.io/download/) | 7+ | Queue persistence and caching |

## Installing Node.js

### Windows

Download the LTS installer from [nodejs.org](https://nodejs.org/en/download/). The installer includes npm.

### macOS

```bash
brew install node
```

### Linux (Debian/Ubuntu)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

## Installing pnpm

```bash
npm install -g pnpm
```

Verify installation:

```bash
node --version   # Should be >= 20.0.0
pnpm --version   # Should be 9+
```

## Installing Java 17

LavaLink requires Java 17. Download from [Azul](https://www.azul.com/downloads/?package=jdk#download-openjdk) or use your system's package manager.

### Windows

Download and install the `.msi` installer. Ensure `java` is on your PATH.

### macOS

```bash
brew install openjdk@17
```

### Linux

```bash
sudo apt install openjdk-17-jre
```

Verify:

```bash
java -version   # Should show 17.x
```

## Installing PostgreSQL

### Windows

Download the installer from [postgresql.org](https://www.postgresql.org/download/windows/). During installation, note the port (default `5432`) and superuser password.

### macOS

```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux

```bash
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## Installing Redis

### Windows

Download from [redis.io](https://redis.io/download/) or use [Memurai](https://www.memurai.com/) (a Windows-compatible Redis distribution).

### macOS

```bash
brew install redis
brew services start redis
```

### Linux

```bash
sudo apt install redis-server
sudo systemctl start redis
```

Verify:

```bash
redis-cli ping   # Should return "PONG"
```

## Next Steps

Once all prerequisites are installed, proceed to [Installation](installation.md).
