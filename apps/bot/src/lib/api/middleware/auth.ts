import type { IncomingMessage, ServerResponse } from 'http';
import { isAuthorizedUser } from '../state';

function sendJson(res: ServerResponse, status: number, data: unknown) {
	res.writeHead(status, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify(data));
}

export function checkAuth(req: IncomingMessage, res: ServerResponse): boolean {
	const authHeader = req.headers.authorization;
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		sendJson(res, 401, { error: 'Missing or invalid Authorization header' });
		return false;
	}

	const token = authHeader.slice(7);
	const expected = process.env.BOT_API_SECRET || 'master-bot-internal-secret';
	if (token !== expected) {
		sendJson(res, 403, { error: 'Invalid API secret' });
		return false;
	}

	return true;
}

export function checkOwner(req: IncomingMessage, res: ServerResponse): boolean {
	if (!checkAuth(req, res)) return false;

	const userId = req.headers['x-user-id'] as string | undefined;
	if (!userId) {
		sendJson(res, 403, { error: 'Missing X-User-Id header' });
		return false;
	}

	if (!isAuthorizedUser(userId)) {
		sendJson(res, 403, { error: 'Not the bot owner or team member' });
		return false;
	}

	return true;
}
