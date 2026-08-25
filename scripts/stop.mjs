import { unlinkSync } from 'fs';
import { PATHS, loadPids, isRunning } from './helpers.mjs';

const pids = loadPids();
if (Object.keys(pids).length === 0) {
  console.log('No running services found.');
  process.exit(0);
}

for (const [name, pid] of Object.entries(pids)) {
  if (isRunning(pid)) {
    try { process.kill(pid, 'SIGTERM'); } catch {}
    console.log(`  ${name} (PID ${pid}) stopped.`);
  } else {
    console.log(`  ${name} (PID ${pid}) already stopped.`);
  }
}

try { unlinkSync(PATHS.pids); } catch {}
console.log('\nAll services stopped.');
