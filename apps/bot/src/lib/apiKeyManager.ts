import { PrismaClient } from '@prisma/client';
import Logger from './logger';

const prisma = new PrismaClient();

/**
 * Maps logical service names to their environment variable equivalents.
 * DB keys take precedence over env vars — if a DB key exists, it wins.
 */
const SERVICE_ENV_MAP: Record<string, string[]> = {
	// YouTube refresh token — can be reused once granted, so env var is valid
	'youtube-refresh-token': ['YOUTUBE_REFRESH_TOKEN'],
	'youtube-api-key': ['YOUTUBE_API_KEY'],
	'spotify-client-id': ['SPOTIFY_CLIENT_ID'],
	'spotify-client-secret': ['SPOTIFY_CLIENT_SECRET'],
	'twitch-client-id': ['TWITCH_CLIENT_ID'],
	'twitch-client-secret': ['TWITCH_CLIENT_SECRET'],
	'genius-api': ['GENIUS_API'],
	'news-api': ['NEWS_API'],
	'klipy-api': ['KLIPY_API']
};

/** Keys that should never be logged or shown in full */
const SENSITIVE_KEYS = new Set([
	'youtube-refresh-token',
	'spotify-client-secret',
	'twitch-client-secret',
	'genius-api',
	'klipy-api',
	'news-api'
]);

// In-memory cache, loaded from DB at startup
const cache = new Map<string, string>();

/**
 * Load all BotSetting rows from the DB into memory.
 * Call this once at startup before the bot logs in.
 */
export async function loadApiKeys(): Promise<void> {
	try {
		const rows = await prisma.botSetting.findMany();
		cache.clear();
		for (const row of rows) {
			cache.set(row.key, row.value);
		}
		Logger.info(`Loaded ${rows.length} API key(s) from database`);
	} catch (err) {
		Logger.error('Failed to load API keys from database: ' + err);
	}
}

/**
 * Get an API key: DB first, then env var fallback.
 * Returns undefined if neither source has the value.
 */
export function getApiKey(service: string): string | undefined {
	// Check DB cache first
	const dbValue = cache.get(service);
	if (dbValue) return dbValue;

	// Fall back to env vars
	const envNames = SERVICE_ENV_MAP[service];
	if (envNames) {
		for (const envName of envNames) {
			const val = process.env[envName];
			if (val) return val;
		}
	}

	return undefined;
}

/**
 * Set an API key in the DB and update the in-memory cache.
 */
export async function setApiKey(service: string, value: string): Promise<void> {
	await prisma.botSetting.upsert({
		where: { key: service },
		update: { value, updatedAt: new Date() },
		create: { key: service, value }
	});
	cache.set(service, value);
}

/**
 * Delete an API key from the DB and the in-memory cache.
 */
export async function deleteApiKey(service: string): Promise<boolean> {
	const result = await prisma.botSetting.deleteMany({ where: { key: service } });
	cache.delete(service);
	return result.count > 0;
}

/**
 * Get all configured services with their values masked.
 */
export function listApiKeys(): Array<{ service: string; configured: boolean; masked: string }> {
	const results: Array<{ service: string; configured: boolean; masked: string }> = [];
	for (const service of Object.keys(SERVICE_ENV_MAP)) {
		const value = getApiKey(service);
		const configured = !!value;
		const masked = value
			? SENSITIVE_KEYS.has(service)
				? maskValue(value)
				: value
			: '(not set)';
		results.push({ service, configured, masked });
	}
	return results;
}

/**
 * Check if a specific service is configured.
 */
export function isConfigured(service: string): boolean {
	return !!getApiKey(service);
}

/**
 * Mask a sensitive value — show first 4 and last 4 chars.
 */
function maskValue(value: string): string {
	if (value.length <= 10) return '****';
	return `${value.slice(0, 4)}${'*'.repeat(value.length - 8)}${value.slice(-4)}`;
}

/**
 * Send a refresh token to LavaLink's YouTube plugin via REST API.
 */
export async function applyYouTubeRefreshToken(refreshToken: string): Promise<boolean> {
	const host = process.env.LAVA_HOST || 'localhost';
	const port = process.env.LAVA_PORT || '2333';
	const pass = process.env.LAVA_PASS || 'youshallnotpass';

	try {
		const resp = await fetch(`http://${host}:${port}/youtube`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Basic ${Buffer.from(`admin:${pass}`).toString('base64')}`
			},
			body: JSON.stringify({
				refreshToken,
				skipInitialization: true
			})
		});

		if (!resp.ok) {
			Logger.error(`LavaLink POST /youtube returned ${resp.status}`);
			return false;
		}

		Logger.info('Applied YouTube refresh token to LavaLink');
		return true;
	} catch (err) {
		Logger.error('Failed to apply YouTube refresh token to LavaLink: ' + err);
		return false;
	}
}

export { SENSITIVE_KEYS, SERVICE_ENV_MAP };

export const SERVICE_DESCRIPTIONS: Record<string, string> = {
	'youtube-refresh-token': 'YouTube OAuth refresh token (set via /set api youtube-oauth or YOUTUBE_REFRESH_TOKEN in .env)',
	'youtube-api-key': 'YouTube Data API v3 key (for search metadata)',
	'spotify-client-id': 'Spotify application client ID',
	'spotify-client-secret': 'Spotify application client secret',
	'twitch-client-id': 'Twitch application client ID',
	'twitch-client-secret': 'Twitch application client secret',
	'genius-api': 'Genius API access token (for lyrics)',
	'news-api': 'NewsAPI.org key (for news commands)',
	'klipy-api': 'Klipy GIF API key'
};
