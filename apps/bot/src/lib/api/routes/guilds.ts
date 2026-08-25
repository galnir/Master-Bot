import type { IncomingMessage, ServerResponse } from 'http';
import { apiState } from '../state';

export function handleGuilds(_req: IncomingMessage, res: ServerResponse) {
	const client = apiState.client;
	if (!client) {
		res.writeHead(503, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Bot not ready' }));
		return;
	}

	const guilds = client.guilds.cache.map(g => ({
		id: g.id,
		name: g.name,
		icon: g.icon,
		memberCount: g.memberCount,
		ownerId: g.ownerId
	}));

	res.writeHead(200, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify({ guilds }));
}
