import { spawn, execSync } from 'child_process';
import { createWriteStream } from 'fs';
import { join } from 'path';
import { createInterface } from 'readline';
import { PATHS, ENV, loadPids, savePids, ensureLogsDir } from './helpers.mjs';

ensureLogsDir();

const C = {
  lavalink:   '\x1b[36m',
  bot:        '\x1b[32m',
  tsc:        '\x1b[33m',
  dashboard:  '\x1b[35m',
  dev:        '\x1b[37m',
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
  const color = C[name] || C.dev;
  return `${DIM}${ts()}${RST} ${color}${BOLD}${name.padEnd(10)}${RST} ${line}`;
}

function info(msg) { console.log(fmt('dev', msg)); }

// ── Log filtering ──────────────────────────────────────────
// Full output always goes to log files. Console only shows important events.

const NOISE_PATTERNS = {
  lavalink: [
    /GC monitoring/i,
    /XNIO/i,
    /JBoss Threads/i,
    /org\.xnio/i,
    /undertow\.servlet/i,
    /DispatcherServlet/i,
    /RequestLoggingFilter/i,
    /ServletWebServerApplicationContext/i,
    /GenericScope/i,
    /BeanFactory/i,
    /NativeLibraryLoader/i,
    /io\.undertow\.websockets/i,
    /Starting compilation/i,
    /Found 0 errors\. Watching/i,
  ],
  bot: [
    /DeprecationWarning.*ready event/i,
    /trace-deprecation/i,
  ],
  tsc: [
    /^\s*$/,
    /Starting compilation in watch mode/i,
    /Found 0 errors\. Watching for file changes/i,
  ],
  dashboard: [
    /prisma:query/i,
    /GET \/api\/trpc\/queue\.getCommands/i,
    /GET \/api\/trpc\/twitch\.getAll/i,
    /POST \/api\/trpc\/guild\.create/i,
    /○ Compiling/i,
    /✓ Compiled/i,
  ],
};

const IMPORTANT_PATTERNS = {
  lavalink: [
    /Started Launcher/i,
    /Lavalink is ready/i,
    /Connection successfully established/i,
    /ERROR|WARN/i,
    /Failed/i,
  ],
  bot: [
    /Logged in as/i,
    /LavaLink.*connected/i,
    /LavaLink.*initialized/i,
    /LavaLink.*error/i,
    /Twitch.*acquired/i,
    /Synced/i,
    /error|fail|warn/i,
  ],
  tsc: [
    /error TS\d+/i,
    /Found \d+ error/i,
  ],
  dashboard: [
    /✓ Ready/i,
    /Error|error|failed/i,
  ],
};

function shouldShowToConsole(name, line) {
  const important = IMPORTANT_PATTERNS[name];
  if (important && important.some(p => p.test(line))) return true;

  const noise = NOISE_PATTERNS[name];
  if (noise && noise.some(p => p.test(line))) return false;

  return true;
}

const procs = {};

function startService(name, command, args, opts = {}) {
  const logFile = join(PATHS.logs, `${name}.log`);
  const logStream = createWriteStream(logFile, { flags: 'w' });

  const child = spawn(command, args, {
    cwd: opts.cwd || PATHS.root,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    env: ENV,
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
  execSync('pnpm -F @master-bot/bot build', { cwd: PATHS.root, stdio: 'pipe', windowsHide: true });
  execSync('pnpm -F @master-bot/bot copy-scripts', { cwd: PATHS.root, stdio: 'pipe', windowsHide: true });
} catch (e) {
  console.log(`${RED}${BOLD}Bot build failed!${RST}`);
  console.log(e.stdout?.toString() || e.message);
  process.exit(1);
}
info('Bot built successfully.');

// ── Start services (all shell: false, full paths) ───────────
startService('lavalink', PATHS.java, ['-Xmx1G', '-jar', 'Lavalink.jar']);
startService('tsc', PATHS.node, [PATHS.tsc, '--watch'], { cwd: PATHS.bot });
startService('bot', PATHS.node, ['dist/index.js'], { cwd: PATHS.bot });
startService('dashboard', PATHS.node, [PATHS.next, 'dev', '-p', '3000'], { cwd: PATHS.dashboard });

// Save PIDs
const pids = {};
for (const [name, proc] of Object.entries(procs)) pids[name] = proc.pid;
savePids(pids);

// ── Banner ──────────────────────────────────────────────────
console.log('');
console.log(`${GREEN}${BOLD}  Master-Bot${RST} ${DIM}running${RST}`);
console.log(`${DIM}  ─────────────────────────────────────────${RST}`);
console.log(`  LavaLink   ${DIM}http://localhost:2333${RST}`);
console.log(`  Dashboard  ${DIM}http://localhost:3000${RST}`);
console.log(`  Bot API    ${DIM}http://localhost:3001${RST}`);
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
