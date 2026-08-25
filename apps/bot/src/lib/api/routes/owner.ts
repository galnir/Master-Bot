import type { IncomingMessage, ServerResponse } from 'http';
import { apiState } from '../state';

export function handleOwner(_req: IncomingMessage, res: ServerResponse) {
	res.writeHead(200, { 'Content-Type': 'application/json' });
	res.end(JSON.stringify({
		id: apiState.ownerId,
		username: apiState.ownerUsername,
		teamMembers: apiState.teamMembers
	}));
}
