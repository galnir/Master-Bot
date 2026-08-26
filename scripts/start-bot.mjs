import { spawn, execSync } from 'child_process';
import { openSync } from 'fs';
import { join } from 'path';
import { PATHS, ENV, loadPids, savePids, isRunning } from './helpers.mjs';

const pids = loadPids();
if (pids.bot && isRunning(pids.bot)) {
  console.log('Bot already running.');
  process.exit(0);
}

console.log('Building bot...');
try {
  execSync('pnpm -F @master-bot/bot build', { cwd: PATHS.root, stdio: 'inherit', windowsHide: true });
  execSync('pnpm -F @master-bot/bot copy-scripts', { cwd: PATHS.root, stdio: 'inherit', windowsHide: true });
} catch {
  console.error('Bot build failed!');
  process.exit(1);
}

const logFile = join(PATHS.logs, 'bot.log');
const out = openSync(logFile, 'w');
const err = openSync(logFile, 'a');

const child = spawn(PATHS.node, ['dist/index.js'], {
  cwd: PATHS.bot,
  detached: true,
  stdio: ['ignore', out, err],
  env: ENV,
});

child.unref();
pids.bot = child.pid;
savePids(pids);
console.log(`Bot started (PID ${child.pid})`);
