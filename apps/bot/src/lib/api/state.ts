import type { Client } from 'discord.js';
import { join } from 'path';

const cwd = process.cwd();

export const apiState = {
	client: null as Client | null,
	ownerId: null as string | null,
	ownerUsername: null as string | null,
	teamMembers: [] as string[],
	startupTime: Date.now(),
	// Dev console logs (written by scripts/dev.mjs) — at project root ./logs/
	consoleLogsDir: join(cwd, '..', '..', 'logs'),
	// Winston application logs — at apps/bot/logs/ (relative to bot cwd)
	winstonLogsDir: join(cwd, 'logs')
};

export function setClient(client: Client) {
	apiState.client = client;
}

export function setOwner(id: string, username: string) {
	apiState.ownerId = id;
	apiState.ownerUsername = username;
}

export function setTeamMembers(ids: string[]) {
	apiState.teamMembers = ids;
}

export function isAuthorizedUser(discordId: string): boolean {
	if (!apiState.ownerId && apiState.teamMembers.length === 0) return true;
	if (apiState.ownerId && discordId === apiState.ownerId) return true;
	if (apiState.teamMembers.length > 0 && apiState.teamMembers.includes(discordId)) return true;
	return false;
}
