import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';
import { exec } from 'child_process';
import net from 'net';

const ROOT = join(import.meta.dirname, '..');
const IS_WIN = process.platform === 'win32';

function loadEnv() {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return {};
  const env = {};
  const content = readFileSync(envPath, 'utf-8');
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();

    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else {
      const hashIndex = val.indexOf('#');
      if (hashIndex !== -1) {
        val = val.slice(0, hashIndex).trim();
      }
    }
    env[key] = val;
  }

  // Ensure NextAuth v5 requirements for production mode
  if (!env.AUTH_SECRET && env.NEXTAUTH_SECRET) {
    env.AUTH_SECRET = env.NEXTAUTH_SECRET;
  }
  if (!env.AUTH_TRUST_HOST) {
    env.AUTH_TRUST_HOST = 'true';
  }

  return env;
}

export const ENV = { ...process.env, ...loadEnv() };
Object.assign(process.env, ENV);

// Port helpers — always read from env, fallback to defaults
function portFromUrl(url, fallback) {
  try { return Number(new URL(url).port) || fallback; } catch { return fallback; }
}

export const PORTS = {
  lava: Number(ENV.LAVA_PORT) || 2333,
  dashboard: portFromUrl(ENV.NEXTAUTH_URL_INTERNAL || ENV.NEXTAUTH_URL, 3000),
  botApi: portFromUrl(ENV.BOT_API_URL, 3001),
  redis: Number(ENV.REDIS_PORT) || 6379,
  postgres: portFromUrl(ENV.DATABASE_URL, 5432),
};

function javaBinary() {
  if (ENV.JAVA_HOME) {
    return join(ENV.JAVA_HOME, 'bin', IS_WIN ? 'java.exe' : 'java');
  }
  return IS_WIN ? 'java.exe' : 'java';
}

// Tool binary paths — these are Node.js scripts with #!/usr/bin/env node shebangs.
// They work on all platforms when passed as arguments to `node`.
// Do NOT append .cmd — that's only for node_modules/.bin shell wrappers.
export const PATHS = {
  root: ROOT,
  bot: join(ROOT, 'apps', 'bot'),
  dashboard: join(ROOT, 'apps', 'dashboard'),
  logs: join(ROOT, 'logs'),
  pids: join(ROOT, 'logs', '.pids'),
  java: javaBinary(),
  node: process.execPath,
  redis: process.platform === 'win32' && existsSync('C:\\Program Files\\Redis\\redis-server.exe')
    ? 'C:\\Program Files\\Redis\\redis-server.exe'
    : 'redis-server',
  tsc: join(ROOT, 'apps', 'bot', 'node_modules', 'typescript', 'bin', 'tsc'),
  next: join(ROOT, 'apps', 'dashboard', 'node_modules', 'next', 'dist', 'bin', 'next'),
};

export function ensureLogsDir() {
  mkdirSync(PATHS.logs, { recursive: true });
}

export function loadPids() {
  ensureLogsDir();
  if (existsSync(PATHS.pids)) return JSON.parse(readFileSync(PATHS.pids, 'utf-8'));
  return {};
}

export function savePids(pids) {
  ensureLogsDir();
  writeFileSync(PATHS.pids, JSON.stringify(pids, null, 2));
}

export function isRunning(pid) {
  try { process.kill(pid, 0); return true; } catch { return false; }
}

/**
 * Check if a TCP port is currently in use.
 * Returns true if something is listening, false otherwise.
 */
export function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(true));
    server.once('listening', () => { server.close(); resolve(false); });
    server.listen(port, '127.0.0.1');
  });
}

/**
 * Free a port by killing any process bound to it.
 * Skips immediately if the port is already free.
 * Uses netstat on Windows, lsof on Linux/macOS.
 */
export async function freePort(port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) return;

  // Quick check: if port is free, skip entirely
  const inUse = await isPortInUse(port).catch(() => false);
  if (!inUse) return;

  try {
    if (IS_WIN) {
      const stdout = await new Promise((resolve) => {
        exec(`netstat -ano -p TCP`, { timeout: 5000, windowsHide: true }, (_err, stdout) => {
          resolve(stdout || '');
        });
      });
      // Find PID listening on this port
      const lines = stdout.split('\n');
      for (const line of lines) {
        if (!line.includes(`:${port}`) || !line.includes('LISTENING')) continue;
        const match = line.trim().match(/\s+(\d+)\s*$/);
        if (match) {
          const pid = Number(match[1]);
          if (pid && pid !== process.pid) {
            try { process.kill(pid, 'SIGTERM'); } catch {}
            console.log(`  Freed port ${port} (killed PID ${pid})`);
          }
        }
        break;
      }
    } else {
      const stdout = await new Promise((resolve) => {
        exec(`lsof -ti :${port}`, { timeout: 5000 }, (_err, stdout) => {
          resolve(stdout || '');
        });
      });
      const pids = stdout.trim().split('\n').filter(Boolean).map(Number);
      for (const pid of pids) {
        if (pid && pid !== process.pid) {
          try { process.kill(pid, 'SIGTERM'); } catch {}
          console.log(`  Freed port ${port} (killed PID ${pid})`);
        }
      }
    }
  } catch {
    // Port not in use or already freed — fine
  }
}
