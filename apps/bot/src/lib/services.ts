import net from 'net';
import { spawn, execSync } from 'child_process';
import { existsSync } from 'fs';
import { join, resolve } from 'path';
import Logger from './logger';

export function isLocalHost(host: string): boolean {
	const normalized = (host || '').trim().toLowerCase();
	return (
		normalized === '127.0.0.1' ||
		normalized === 'localhost' ||
		normalized === '::1' ||
		normalized === '0.0.0.0' ||
		normalized === 'localhost.localdomain'
	);
}

function checkSinglePort(host: string, port: number, timeout = 1500): Promise<boolean> {
	return new Promise((resolve) => {
		const socket = new net.Socket();
		let status = false;

		socket.setTimeout(timeout);
		socket.on('connect', () => {
			status = true;
			socket.destroy();
		});

		socket.on('timeout', () => {
			socket.destroy();
		});

		socket.on('error', () => {
			socket.destroy();
		});

		socket.on('close', () => {
			resolve(status);
		});

		socket.connect(port, host);
	});
}

export async function isPortOpen(host: string, port: number, timeout = 1500): Promise<boolean> {
	if (isLocalHost(host)) {
		const targets = Array.from(new Set(['127.0.0.1', host, '::1']));
		for (const target of targets) {
			const open = await checkSinglePort(target, port, timeout);
			if (open) return true;
		}
		return false;
	}

	return checkSinglePort(host, port, timeout);
}

export async function waitForPort(host: string, port: number, maxWaitMs = 10000): Promise<boolean> {
	const startTime = Date.now();
	while (Date.now() - startTime < maxWaitMs) {
		const open = await isPortOpen(host, port, 1000);
		if (open) return true;
		await new Promise((r) => setTimeout(r, 500));
	}
	return false;
}

export function findRedisExecutable(): string {
	const candidates = [
		'redis-server',
		'redis-server.exe',
		'C:\\Program Files\\Redis\\redis-server.exe',
		'C:\\Program Files\\Redis-x64\\redis-server.exe',
		'C:\\redis\\redis-server.exe',
		'/usr/bin/redis-server',
		'/usr/local/bin/redis-server',
		'/opt/homebrew/bin/redis-server'
	];

	for (const path of candidates) {
		if ((path.includes('\\') || path.includes('/')) && existsSync(path)) {
			return path;
		}
	}
	return 'redis-server';
}

export async function ensureRedisRunning(): Promise<boolean> {
	if (process.env.REDIS_EXTERNAL === 'true') {
		Logger.info('REDIS_EXTERNAL=true set — skipping local Redis auto-launch check');
		return true;
	}

	const host = process.env.REDIS_HOST || '127.0.0.1';
	const port = Number.parseInt(process.env.REDIS_PORT!) || 6379;

	const open = await isPortOpen(host, port);
	if (open) {
		Logger.info(`Redis server is running on ${host}:${port}`);
		return true;
	}

	if (!isLocalHost(host)) {
		Logger.warn(`Redis server on remote host ${host}:${port} is offline — skipping local process spawn`);
		return false;
	}

	Logger.warn(`Redis server is offline on local host ${host}:${port}. Spawning local Redis process...`);

	const redisBin = findRedisExecutable();
	try {
		const child = spawn(redisBin, [], {
			cwd: redisBin.includes('\\') || redisBin.includes('/') ? resolve(redisBin, '..') : process.cwd(),
			detached: true,
			stdio: 'ignore',
			windowsHide: true
		});
		child.unref();
	} catch (err) {
		Logger.error(`Failed to launch Redis binary (${redisBin}): ${err}`);
	}

	const started = await waitForPort(host, port, 8000);
	if (started) {
		Logger.info(`Redis server started successfully on ${host}:${port}`);
		return true;
	}

	Logger.error(`Could not start Redis server on ${host}:${port}. Please ensure Redis is installed and running.`);
	return false;
}

export async function ensureLavaLinkRunning(): Promise<boolean> {
	if (process.env.LAVALINK_EXTERNAL === 'true') {
		Logger.info('LAVALINK_EXTERNAL=true set — skipping local LavaLink auto-launch check');
		return true;
	}

	const host = process.env.LAVA_HOST || '127.0.0.1';
	const port = Number.parseInt(process.env.LAVA_PORT!) || 2333;

	const open = await isPortOpen(host, port);
	if (open) {
		Logger.info(`LavaLink server is running on ${host}:${port}`);
		return true;
	}

	if (!isLocalHost(host)) {
		Logger.warn(`LavaLink server on remote host ${host}:${port} is offline — skipping local process spawn`);
		return false;
	}

	Logger.warn(`LavaLink server is offline on local host ${host}:${port}. Spawning local LavaLink process...`);

	const candidates = [
		resolve(process.cwd(), 'Lavalink.jar'),
		resolve(process.cwd(), '../../Lavalink.jar'),
		resolve(process.cwd(), '../Lavalink.jar')
	];

	const jarPath = candidates.find((p) => existsSync(p));
	if (!jarPath) {
		Logger.error('Lavalink.jar file not found in workspace root. Skipping automatic launch.');
		return false;
	}

	const javaBin = process.env.JAVA_HOME
		? join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
		: process.platform === 'win32' ? 'java.exe' : 'java';

	try {
		const child = spawn(javaBin, ['-Xmx1G', '-jar', jarPath], {
			cwd: resolve(jarPath, '..'),
			detached: true,
			stdio: 'ignore',
			windowsHide: true
		});
		child.unref();
	} catch (err) {
		Logger.error(`Failed to spawn LavaLink process: ${err}`);
	}

	const started = await waitForPort(host, port, 12000);
	if (started) {
		Logger.info(`LavaLink server started successfully on ${host}:${port}`);
		return true;
	}

	Logger.error(`Could not start LavaLink server on ${host}:${port}.`);
	return false;
}

export async function ensurePostgresRunning(): Promise<boolean> {
	if (process.env.POSTGRES_EXTERNAL === 'true') {
		Logger.info('POSTGRES_EXTERNAL=true set — skipping local PostgreSQL auto-launch check');
		return true;
	}

	let host = '127.0.0.1';
	let port = 5432;

	if (process.env.DATABASE_URL) {
		try {
			const parsed = new URL(process.env.DATABASE_URL);
			host = parsed.hostname || '127.0.0.1';
			port = Number.parseInt(parsed.port) || 5432;
		} catch {
			// use defaults
		}
	}

	const open = await isPortOpen(host, port);
	if (open) {
		Logger.info(`PostgreSQL database server is running on ${host}:${port}`);
		return true;
	}

	if (!isLocalHost(host)) {
		Logger.warn(`PostgreSQL server on remote host ${host}:${port} is offline — skipping local service start`);
		return false;
	}

	Logger.warn(`PostgreSQL server is offline on local host ${host}:${port}. Attempting to start local PostgreSQL service...`);

	try {
		if (process.platform === 'win32') {
			try {
				execSync('net start postgresql-x64-16', { stdio: 'ignore', windowsHide: true });
			} catch {
				try {
					execSync('net start postgresql', { stdio: 'ignore', windowsHide: true });
				} catch {
					// Silent
				}
			}
		} else {
			execSync('service postgresql start || systemctl start postgresql', { stdio: 'ignore' });
		}
	} catch (err) {
		Logger.error(`Failed to start PostgreSQL service: ${err}`);
	}

	const started = await waitForPort(host, port, 8000);
	if (started) {
		Logger.info(`PostgreSQL server started successfully on ${host}:${port}`);
		return true;
	}

	Logger.error(`Could not start PostgreSQL server on ${host}:${port}. Please ensure PostgreSQL is running.`);
	return false;
}

export async function ensureAllRequiredServices(): Promise<void> {
	Logger.info('Verifying configured services (PostgreSQL, Redis, LavaLink)...');
	await ensurePostgresRunning();
	await ensureRedisRunning();
	await ensureLavaLinkRunning();
}
