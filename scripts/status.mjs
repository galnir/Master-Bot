import { PATHS, loadPids, isRunning } from './helpers.mjs';

const pids = loadPids();
if (Object.keys(pids).length === 0) {
  console.log('No services running.');
  process.exit(0);
}

console.log('\n  Service Status\n  ──────────────\n');
for (const [name, pid] of Object.entries(pids)) {
  const running = isRunning(pid);
  const icon = running ? '\x1b[32m●' : '\x1b[31m●';
  const status = running ? '' : ' (stopped)';
  console.log(`  ${icon}\x1b[0m ${name.padEnd(12)} PID ${pid}${status}`);
}
console.log('');
