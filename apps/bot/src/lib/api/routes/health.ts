import type { IncomingMessage, ServerResponse } from 'http';
import { apiState } from '../state';

export function handleHealth(_req: IncomingMessage, res: ServerResponse) {
	const mem = process.memoryUsage();
	const uptime = Math.floor((Date.now() - apiState.startupTime) / 1000);

	res.writeHead(200, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify({
		status: 'ok',
		uptime,
		startupTime: new Date(apiState.startupTime).toISOString(),
		memory: {
			rss: Math.round(mem.rss / 1024 / 1024),
			heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
			heapTotal: Math.round(mem.heapTotal / 1024 / 1024)
		},
		node: process.version,
		platform: process.platform,
		arch: process.arch
	}));
}
