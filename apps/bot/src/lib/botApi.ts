import { createServer, type IncomingMessage, type ServerResponse } from 'http';
import Logger from './logger';

let clientRef: any = null;
const PORT = 3001;

function sendJson(res: ServerResponse, status: number, data: unknown) {
	res.writeHead(status, {
		'Content-Type': 'application/json',
		'Access-Control-Allow-Origin': '*',
		'Access-Control-Allow-Methods': 'GET, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type'
	});
	res.end(JSON.stringify(data));
}

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
	if (req.method === 'OPTIONS') {
		sendJson(res, 204, null);
		return;
	}

	if (req.method !== 'GET') {
		sendJson(res, 405, { error: 'Method not allowed' });
		return;
	}

	// Strip /api/bot prefix
	const rawPath = (req.url ?? '/').split('?')[0];
	const stripped = rawPath.replace(/^\/api\/bot\/?/, '');
	const parts = stripped.split('/').filter(Boolean);
	const route = parts[0] ?? '';
	const param = parts[1] ?? null;
	const sub = parts[2] ?? null;

	if (!clientRef) {
		sendJson(res, 503, { error: 'Bot not ready' });
		return;
	}

	try {
		switch (route) {
			case 'guilds': {
				const guilds = clientRef.guilds.cache.map((g: any) => ({
					id: g.id,
					name: g.name,
					icon: g.icon,
					memberCount: g.memberCount,
					ownerId: g.ownerId
				}));
				sendJson(res, 200, { guilds });
				break;
			}

			case 'guild': {
				if (!param) {
					sendJson(res, 400, { error: 'Missing guild ID' });
					return;
				}
				const guild = clientRef.guilds.cache.get(param);
				if (!guild) {
					sendJson(res, 404, { error: 'Guild not found in bot cache' });
					return;
				}

				if (sub === 'player') {
					const queues = (clientRef.music as any).queues;
					const queue = queues?.get(param);
					const player = (clientRef.music as any).players?.get?.(param);
					sendJson(res, 200, {
						guildId: param,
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
					});
					return;
				}

				if (sub === 'queue') {
					const queue = (clientRef.music as any).queues?.get(param);
					if (!queue) {
						sendJson(res, 200, { tracks: [] });
						return;
					}
					const tracks = queue.tracks?.map((t: any) => ({
						title: t.info?.title,
						author: t.info?.author,
						duration: t.info?.duration,
						uri: t.info?.uri,
						requester: t.requester?.displayName ?? null
					})) ?? [];
					sendJson(res, 200, { tracks });
					return;
				}

				sendJson(res, 200, {
					id: guild.id,
					name: guild.name,
					icon: guild.icon,
					memberCount: guild.memberCount,
					ownerId: guild.ownerId
				});
				break;
			}

			default:
				sendJson(res, 404, { error: 'Unknown endpoint' });
		}
	} catch (err) {
		Logger.error('Bot API error: ' + err);
		sendJson(res, 500, { error: 'Internal server error' });
	}
}

export function startBotApi(client: any) {
	clientRef = client;
	const server = createServer(handleRequest);
	server.listen(PORT, '127.0.0.1', () => {
		Logger.info(`Bot state API listening on http://127.0.0.1:${PORT}`);
	});
	return server;
}
