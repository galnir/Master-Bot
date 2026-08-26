import type { IncomingMessage, ServerResponse } from 'http';
import { apiState } from '../state';

export function handleStatus(_req: IncomingMessage, res: ServerResponse) {
	const client = apiState.client;
	if (!client) {
		res.writeHead(503, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Bot not ready' }));
		return;
	}

	const mem = process.memoryUsage();
	const uptime = Math.floor((Date.now() - apiState.startupTime) / 1000);

	let lavalink = { connected: false, nodes: [] as any[] };
	try {
		const nodes = (client as any).music?.nodeManager?.nodes;
		if (nodes) {
			const nodeList = nodes instanceof Map ? Array.from(nodes.values()) : [];
			lavalink = {
				connected: nodeList.some((n: any) => n.connected),
				nodes: nodeList.map((n: any) => ({
					id: n.id,
					connected: n.connected,
					stats: n.stats ?? null
				}))
			};
		}
	} catch {}

	let redis = { connected: false };
	try {
		const redisClient = (client as any).redis;
		if (redisClient && (redisClient.status === 'ready' || redisClient.status === 'connecting')) {
			redis = { connected: true };
		}
	} catch {}

	let twitch = { connected: false };
	try {
		const token = (client as any).twitch?.auth?.access_token;
		twitch = { connected: !!token };
	} catch {}

	res.writeHead(200, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify({
		uptime,
		startupTime: new Date(apiState.startupTime).toISOString(),
		memory: {
			rss: Math.round(mem.rss / 1024 / 1024),
			heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
			heapTotal: Math.round(mem.heapTotal / 1024 / 1024)
		},
		guildCount: client.guilds.cache.size,
		userCount: client.guilds.cache.reduce((sum: number, g: any) => sum + g.memberCount, 0),
		lavalink,
		redis,
		twitch,
		owner: {
			id: apiState.ownerId,
			username: apiState.ownerUsername
		}
	}));
}
