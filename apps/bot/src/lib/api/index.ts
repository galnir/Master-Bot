import { createServer, type IncomingMessage, type ServerResponse } from 'http';
import { setCorsHeaders } from './middleware/cors';
import { checkOwner } from './middleware/auth';
import { apiState, setClient, setOwner, setTeamMembers } from './state';
import { handleHealth } from './routes/health';
import { handleGuilds } from './routes/guilds';
import { handleGuild } from './routes/guild';
import { handleOwner } from './routes/owner';
import { handleStatus } from './routes/status';
import { handleLogsList, handleLogsContent } from './routes/logs';
import Logger from '../logger';

const PORT = (() => {
	try { return Number(new URL(process.env.BOT_API_URL || 'http://127.0.0.1:3001').port) || 3001; } catch { return 3001; }
})();

function sendJson(res: ServerResponse, status: number, data: unknown) {
	res.writeHead(status, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify(data));
}

function parsePath(url: string): { path: string; parts: string[] } {
	const path = (url ?? '/').split('?')[0];
	const parts = path.replace(/^\/api\/bot\/?/, '').split('/').filter(Boolean);
	return { path, parts };
}

async function handleRequest(req: IncomingMessage, res: ServerResponse) {
	setCorsHeaders(res);

	if (req.method === 'OPTIONS') {
		res.writeHead(204);
		res.end();
		return;
	}

	if (req.method !== 'GET') {
		sendJson(res, 405, { error: 'Method not allowed' });
		return;
	}

	if (!apiState.client) {
		sendJson(res, 503, { error: 'Bot not ready' });
		return;
	}

	const { parts } = parsePath(req.url ?? '');
	const route = parts[0] ?? '';
	const param = parts[1] ?? null;
	const sub = parts[2] ?? null;

	try {
		switch (route) {
			case 'health':
				return handleHealth(req, res);

			case 'owner':
				return handleOwner(req, res);

			case 'status':
				if (!checkOwner(req, res)) return;
				return handleStatus(req, res);

			case 'guilds':
				return handleGuilds(req, res);

			case 'guild':
				return handleGuild(req, res, param ?? '', sub ?? undefined);

			case 'logs': {
				if (!checkOwner(req, res)) return;

				// Join all remaining parts as the service name (e.g. "winston/Master-Bot-08-25-2026")
				const service = parts.slice(1).join('/');
				if (!service) {
					return await handleLogsList(req, res);
				}
				return await handleLogsContent(req, res, service);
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
	setClient(client);

	// Fetch bot owner ID from Discord API
	fetchOwnerInfo();

	const server = createServer(handleRequest);
	server.listen(PORT, '127.0.0.1', () => {
		Logger.info(`Bot API listening on http://127.0.0.1:${PORT}`);
	});
	return server;
}

async function fetchOwnerInfo() {
	try {
		const token = process.env.DISCORD_TOKEN;
		if (!token) return;

		const appResp = await fetch('https://discord.com/api/v10/oauth2/applications/@me', {
			headers: { Authorization: `Bot ${token}` }
		});

		if (!appResp.ok) {
			Logger.warn('Failed to fetch application info: ' + appResp.status);
			return;
		}

		const app = await appResp.json() as any;

		// Team apps: team.owner_user_id is the team owner, team.members lists all members
		// Non-team apps: owner.id is the single owner
		if (app.team) {
			const teamOwnerId = app.team.owner_user_id;
			const teamMembers = (app.team.members ?? [])
				.filter((m: any) => m.permissions?.includes('*'))
				.map((m: any) => m.user?.id)
				.filter(Boolean);

			// Use team owner as primary, but also store all *-permission members
			const allAuthorized = teamOwnerId
				? [teamOwnerId, ...teamMembers.filter((id: string) => id !== teamOwnerId)]
				: teamMembers;

			setTeamMembers(allAuthorized);

			if (teamOwnerId) {
				const teamMember = app.team.members?.find((m: any) => m.user?.id === teamOwnerId);
				setOwner(teamOwnerId, teamMember?.user?.username ?? app.team.name ?? 'Team Owner');
				Logger.info(`Bot team owner identified: ${teamMember?.user?.username ?? teamOwnerId}`);
				Logger.info(`Team members with full access: ${allAuthorized.join(', ')}`);
			}
		} else if (app.owner) {
			setOwner(app.owner.id, app.owner.username ?? 'Unknown');
			Logger.info(`Bot owner identified: ${app.owner.username} (${app.owner.id})`);
		}
	} catch (err) {
		Logger.error('Failed to fetch bot owner info: ' + err);
	}
}
