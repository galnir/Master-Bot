import { spawn } from 'child_process';
import { openSync } from 'fs';
import { join } from 'path';
import { PATHS, PORTS, ENV, loadPids, savePids, isRunning } from './helpers.mjs';

const pids = loadPids();
if (pids.dashboard && isRunning(pids.dashboard)) {
  console.log('Dashboard already running.');
  process.exit(0);
}

const logFile = join(PATHS.logs, 'dashboard.log');
const out = openSync(logFile, 'w');
const err = openSync(logFile, 'a');

const child = spawn(PATHS.node, [PATHS.next, 'start', '-p', String(PORTS.dashboard)], {
  cwd: PATHS.dashboard,
  detached: true,
  stdio: ['ignore', out, err],
  env: { ...ENV, NODE_ENV: 'production' },
});

child.unref();
pids.dashboard = child.pid;
savePids(pids);
console.log(`Dashboard started (PID ${child.pid})`);
