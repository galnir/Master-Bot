import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const ROOT = join(import.meta.dirname, '..');

function loadEnv() {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return {};
  const env = {};
  const lines = readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

export const ENV = { ...process.env, ...loadEnv() };

export const PATHS = {
  root: ROOT,
  bot: join(ROOT, 'apps', 'bot'),
  dashboard: join(ROOT, 'apps', 'dashboard'),
  logs: join(ROOT, 'logs'),
  pids: join(ROOT, 'logs', '.pids'),
  java: process.env.JAVA_HOME
    ? join(process.env.JAVA_HOME, 'bin', 'java.exe')
    : 'C:\\Program Files\\Eclipse Adoptium\\jdk-17.0.20.8-hotspot\\bin\\java.exe',
  node: process.execPath,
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
