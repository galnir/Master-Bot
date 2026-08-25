import { env } from '../env';

const BASE_URL = 'https://api.klipy.com/api/v1';

interface KlipyMedia {
	url: string;
	dims: [number, number];
	size: number;
}

interface KlipyItem {
	id: string;
	url: string;
	gif: KlipyMedia;
	tinygif: KlipyMedia;
	mediumgif?: KlipyMedia;
	nanogif?: KlipyMedia;
	preview?: KlipyMedia;
	tags: string[];
}

interface KlipyResponse {
	result: KlipyItem[];
	pages: {
		current: number;
		total: number;
	};
}

function getApiKey(): string | null {
	return env.KLIPY_API || null;
}

function pickRandomGif(items: KlipyItem[]): string | null {
	if (!items.length) return null;
	const item = items[Math.floor(Math.random() * items.length)];
	// Prefer mediumgif > gif > tinygif for Discord embedding
	return item.mediumgif?.url || item.gif?.url || item.tinygif?.url || item.url || null;
}

export async function searchGifs(query: string): Promise<string | null> {
	const key = getApiKey();
	if (!key) return null;

	const url = `${BASE_URL}/${key}/gifs/search?q=${encodeURIComponent(query)}&limit=20`;
	const response = await fetch(url);
	if (!response.ok) return null;

	const data = await response.json() as KlipyResponse;
	return pickRandomGif(data.result || []);
}

export async function trendingGifs(): Promise<string | null> {
	const key = getApiKey();
	if (!key) return null;

	const url = `${BASE_URL}/${key}/gifs/trending?limit=20`;
	const response = await fetch(url);
	if (!response.ok) return null;

	const data = await response.json() as KlipyResponse;
	return pickRandomGif(data.result || []);
}
