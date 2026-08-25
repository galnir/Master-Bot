import { spawn } from 'child_process';
import { openSync } from 'fs';
import { PATHS, ENV, loadPids, savePids, isRunning } from './helpers.mjs';

const pids = loadPids();
if (pids.lavalink && isRunning(pids.lavalink)) {
  console.log('LavaLink already running.');
  process.exit(0);
}

const logFile = PATHS.logs + '/lavalink.log';
const out = openSync(logFile, 'w');
const err = openSync(logFile, 'a');

const child = spawn(PATHS.java, ['-Xmx1G', '-jar', 'Lavalink.jar'], {
  cwd: PATHS.root,
  detached: true,
  stdio: ['ignore', out, err],
  env: ENV,
});

child.unref();
pids.lavalink = child.pid;
savePids(pids);
console.log(`LavaLink started (PID ${child.pid})`);
