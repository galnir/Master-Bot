import type { IncomingMessage, ServerResponse } from 'http';
import { apiState } from '../state';

export function handleGuild(req: IncomingMessage, res: ServerResponse, guildId: string, sub?: string) {
	const client = apiState.client;
	if (!client) {
		res.writeHead(503, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Bot not ready' }));
		return;
	}

	if (!guildId) {
		res.writeHead(400, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Missing guild ID' }));
		return;
	}

	const guild = client.guilds.cache.get(guildId);
	if (!guild) {
		res.writeHead(404, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ error: 'Guild not found in bot cache' }));
		return;
	}

	if (sub === 'player') {
		const clientAny = client as any;
		const queues = clientAny.music?.queues;
		const queue = queues?.get(guildId);
		const player = clientAny.music?.players?.get?.(guildId);

		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({
			guildId,
			hasPlayer: !!player,
			player: player ? {
				guildId: player.guildId,
				paused: player.paused,
				volume: player.volume,
				track: player.queue?.current ? {
					title: player.queue.current.info?.title,
					author: player.queue.current.info?.author,
					duration: player.queue.current.info?.duration,
					uri: player.queue.current.info?.uri
				} : null
			} : null,
			queueLength: queue?.size ?? 0
		}));
		return;
	}

	if (sub === 'queue') {
		const queue = (client as any).music?.queues?.get(guildId);
		if (!queue) {
			res.writeHead(200, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify({ tracks: [] }));
			return;
		}

		const tracks = queue.tracks?.map((t: any) => ({
			title: t.info?.title,
			author: t.info?.author,
			duration: t.info?.duration,
			uri: t.info?.uri,
			requester: t.requester?.displayName ?? null
		})) ?? [];

		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify({ tracks }));
		return;
	}

	res.writeHead(200, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify({
		id: guild.id,
		name: guild.name,
		icon: guild.icon,
		memberCount: guild.memberCount,
		ownerId: guild.ownerId
	}));
}
