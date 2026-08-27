import { spawn, execSync } from 'child_process';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { createInterface } from 'readline';
import { PATHS, PORTS, ENV, loadPids, savePids, ensureLogsDir, freePort, isPortInUse } from './helpers.mjs';

ensureLogsDir();

const PROD_ENV = { ...ENV, NODE_ENV: 'production', LOG_LEVEL: 'info' };
Object.assign(process.env, PROD_ENV);

const C = {
  lavalink:   '\x1b[36m',
  bot:        '\x1b[32m',
  tsc:        '\x1b[33m',
  dashboard:  '\x1b[35m',
  start:      '\x1b[37m',
};
const RST = '\x1b[0m';
const DIM = '\x1b[2m';
const BOLD = '\x1b[1m';
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';

function ts() {
  return new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function fmt(name, line) {
  const color = C[name] || C.start;
  return `${DIM}${ts()}${RST} ${color}${BOLD}${name.padEnd(10)}${RST} ${line}`;
}

function info(msg) { console.log(fmt('start', msg)); }

// ── Process output is logged to files only ───────────────────
// Console shows only the start script's own messages.

function shouldShowToConsole(name, line) {
  if (name === 'lavalink') {
    // Show OAuth device flow prompts so the host sees them immediately
    if (/OAUTH|DO NOT AUTHORISE|google\.com\/device|enter code|refresh.token/i.test(line)) {
      return true;
    }
  }
  return false;
}

const procs = {};

function startService(name, command, args, opts = {}) {
  const logFile = join(PATHS.logs, `${name}.log`);
  const logStream = createWriteStream(logFile, { flags: 'w' });

  const child = spawn(command, args, {
    cwd: opts.cwd || PATHS.root,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env: PROD_ENV,
  });

  createInterface({ input: child.stdout }).on('line', (line) => {
    logStream.write(line + '\n');
    if (shouldShowToConsole(name, line)) {
      console.log(fmt(name, line));
    }
  });

  createInterface({ input: child.stderr }).on('line', (line) => {
    logStream.write(line + '\n');
    if (shouldShowToConsole(name, line)) {
      console.log(fmt(name, line));
    }
  });

  procs[name] = child;
  return child;
}

// ── Build bot ───────────────────────────────────────────────
info('Building bot...');
try {
  execSync('pnpm -F @master-bot/bot build', { cwd: PATHS.root, stdio: 'pipe', windowsHide: true, env: PROD_ENV });
  execSync('pnpm -F @master-bot/bot copy-scripts', { cwd: PATHS.root, stdio: 'pipe', windowsHide: true, env: PROD_ENV });
} catch (e) {
  console.log(`${RED}${BOLD}Bot build failed!${RST}`);
  console.log(e.stdout?.toString() || e.message);
  process.exit(1);
}
info('Bot built successfully.');

// ── Free configured ports ─────────────────────────────────────
info('Freeing configured ports...');
if (PROD_ENV.LAVA_EXTERNAL !== 'true') await freePort(PORTS.lava);
await freePort(PORTS.dashboard);
await freePort(PORTS.botApi);

// ── Start services (all shell: false, full paths) ───────────
const redisInUse = await isPortInUse(PORTS.redis).catch(() => false);
if (!redisInUse) {
	info('Starting local Redis server...');
	startService('redis', PATHS.redis, []);
}

if (PROD_ENV.LAVA_EXTERNAL !== 'true') {
	startService('lavalink', PATHS.java, ['-Xmx1G', '-jar', 'Lavalink.jar']);
} else {
	info('LavaLink external — skipping local launch');
}
startService('tsc', PATHS.node, [PATHS.tsc, '--watch'], { cwd: PATHS.bot });
startService('bot', PATHS.node, ['dist/index.js'], { cwd: PATHS.bot });
startService('dashboard', PATHS.node, [PATHS.next, 'dev', '-p', String(PORTS.dashboard)], { cwd: PATHS.dashboard });

// Save PIDs
const pids = {};
for (const [name, proc] of Object.entries(procs)) pids[name] = proc.pid;
savePids(pids);

// ── Banner ──────────────────────────────────────────────────
console.log('');
console.log(`${GREEN}${BOLD}  Master-Bot (Production Mode)${RST} ${DIM}running${RST}`);
console.log(`${DIM}  ─────────────────────────────────────────${RST}`);
if (PROD_ENV.LAVA_EXTERNAL !== 'true') {
  console.log(`  LavaLink   ${DIM}http://localhost:${PORTS.lava}${RST}`);
}
console.log(`  Dashboard  ${DIM}http://localhost:${PORTS.dashboard}${RST}`);
console.log(`  Bot API    ${DIM}http://localhost:${PORTS.botApi}${RST}`);
console.log(`${DIM}  ─────────────────────────────────────────${RST}`);
console.log(`  ${DIM}Ctrl+C to stop all services${RST}`);
console.log(`  ${DIM}Full logs in ./logs/${RST}`);
console.log('');

// ── Graceful shutdown ───────────────────────────────────────
function shutdown() {
  info('Shutting down...');
  const pids = loadPids();
  for (const [name, pid] of Object.entries(pids)) {
    try { process.kill(pid, 'SIGTERM'); } catch {}
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('SIGBREAK', shutdown);
