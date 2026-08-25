import type { IncomingMessage, ServerResponse } from 'http';
import { readdir, stat, readFile } from 'fs/promises';
import { join } from 'path';
import { apiState } from '../state';

const CONSOLE_SERVICES = ['lavalink', 'bot', 'dashboard', 'tsc'];

function parseQuery(url: string): URLSearchParams {
	const idx = url.indexOf('?');
	return new URLSearchParams(idx >= 0 ? url.slice(idx + 1) : '');
}

export async function handleLogsList(_req: IncomingMessage, res: ServerResponse) {
	try {
		const files: Array<{ name: string; fileName: string; size: number; modified: string; source: string }> = [];

		for (const name of CONSOLE_SERVICES) {
			const filePath = join(apiState.consoleLogsDir, `${name}.log`);
			try {
				const s = await stat(filePath);
				if (s.size > 0) {
					files.push({ name, fileName: `${name}.log`, size: s.size, modified: s.mtime.toISOString(), source: 'console' });
				}
			} catch {}
		}

		try {
			const botFiles = await readdir(apiState.winstonLogsDir);
			const logFiles = botFiles
				.filter(f => f.startsWith('Master-Bot-') && f.endsWith('.log'))
				.sort()
				.reverse()
				.slice(0, 7);

			for (const f of logFiles) {
				const s = await stat(join(apiState.winstonLogsDir, f));
				files.push({ name: `winston/${f.replace('.log', '')}`, fileName: f, size: s.size, modified: s.mtime.toISOString(), source: 'winston' });
			}
		} catch {}

		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ files }));
	} catch {
		res.writeHead(500, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Failed to list log files' }));
	}
}

export async function handleLogsContent(req: IncomingMessage, res: ServerResponse, service: string) {
	const query = parseQuery(req.url ?? '');
	const lines = Math.min(parseInt(query.get('lines') ?? '200', 10), 2000);
	const offset = Math.max(parseInt(query.get('offset') ?? '0', 10), 0);

	let filePath: string;

	if (service.startsWith('winston/')) {
		const fileName = service.replace('winston/', '') + '.log';
		filePath = join(apiState.winstonLogsDir, fileName);
	} else if (CONSOLE_SERVICES.includes(service)) {
		filePath = join(apiState.consoleLogsDir, `${service}.log`);
	} else {
		res.writeHead(400, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Invalid service name' }));
		return;
	}

	try {
		const content = await readFile(filePath, 'utf-8');
		const allLines = content.split('\n');
		const total = allLines.length;
		const sliced = allLines.slice(offset, offset + lines);

		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ content: sliced.join('\n'), total, offset, lines: sliced.length, hasMore: offset + lines < total }));
	} catch {
		res.writeHead(404, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Log file not found' }));
	}
}
