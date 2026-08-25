import { existsSync, readFileSync, statSync, openSync, readSync, closeSync } from 'fs';
import { join } from 'path';
import { PATHS } from './helpers.mjs';

const services = ['lavalink', 'tsc', 'bot', 'dashboard'];
const target = process.argv[2];

if (target && services.includes(target)) {
  const logFile = join(PATHS.logs, `${target}.log`);
  if (!existsSync(logFile)) {
    console.log(`No log file for ${target}. Is it running?`);
    process.exit(1);
  }
  console.log(`Following ${target} (Ctrl+C to stop)...\n`);
  tailFile(logFile);
} else if (target === 'all' || !target) {
  for (const svc of services) {
    const logFile = join(PATHS.logs, `${svc}.log`);
    if (existsSync(logFile)) {
      const content = readFileSync(logFile, 'utf-8');
      if (content.trim()) {
        console.log(`\n=== ${svc.toUpperCase()} ===`);
        console.log(content);
      }
    }
  }
} else {
  console.log(`Usage: pnpm logs [service]`);
  console.log(`Services: ${services.join(', ')}, all`);
  process.exit(1);
}

function tailFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  if (content.trim()) process.stdout.write(content);

  let lastSize = statSync(filePath).size;
  const interval = setInterval(() => {
    try {
      const newSize = statSync(filePath).size;
      if (newSize > lastSize) {
        const fd = openSync(filePath, 'r');
        const buf = Buffer.alloc(newSize - lastSize);
        readSync(fd, buf, 0, buf.length, lastSize);
        closeSync(fd);
        process.stdout.write(buf.toString());
        lastSize = newSize;
      }
    } catch {}
  }, 1000);

  process.on('SIGINT', () => { clearInterval(interval); process.exit(0); });
  process.on('SIGTERM', () => { clearInterval(interval); process.exit(0); });
}
