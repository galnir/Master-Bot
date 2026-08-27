import { container } from '@sapphire/framework';
import { Song } from './classes/Song';
import type { User } from 'discord.js';

const SPOTIFY_URL_REGEX = /open\.spotify\.com\/(track|album|playlist|artist)\//;
const SPOTIFY_URI_REGEX = /^spotify:(track|album|playlist|artist):/;
const SPOTIFY_SEARCH_PREFIX = /^(spsearch|sprec):/;
const PREVIEW_URL_REGEX = /\/preview\//;

function isSpotifyQuery(query: string): boolean {
	return SPOTIFY_URL_REGEX.test(query)
		|| SPOTIFY_URI_REGEX.test(query)
		|| SPOTIFY_SEARCH_PREFIX.test(query);
}

function isPreviewUrl(uri: string): boolean {
	return PREVIEW_URL_REGEX.test(uri);
}

export default async function searchSong(
	query: string,
	user: User
): Promise<[string, Song[]]> {
	// If query looks like a Spotify URL/URI, let LavaSrc handle it directly.
	// Otherwise, use YouTube search (ytsearch) — SoundCloud public API only returns 30s preview URLs.
	const defaultSource = isSpotifyQuery(query) ? undefined : 'ytsearch';
	return searchSongWithSource(query, user, defaultSource as any);
}

export async function searchSongWithSource(
	query: string,
	user: User,
	source?: 'ytmsearch' | 'ytsearch' | 'scsearch' | 'bcsearch' | string
): Promise<[string, Song[]]> {
	const { client } = container;
	let tracks: Song[] = [];
	let displayMessage = '';
	const { avatar, defaultAvatarURL, id, displayName } = user;

	const requester = {
		avatar,
		defaultAvatarURL,
		id,
		name: displayName
	};

	try {
		const nodes = client.music.nodeManager.leastUsedNodes();
		const node = nodes[0];
		if (!node) {
			displayMessage = ':x: No Lavalink node available!';
			return [displayMessage, tracks];
		}

		// Spotify URLs/URIs are handled natively by LavaSrc plugin — pass without source
		const searchOptions = source ? { query, source: source as any } : { query };

		let result = await node.search(searchOptions, user);

		// If no results and we used an explicit source, fall back to YouTube search.
		if (!result || !result.tracks || result.tracks.length === 0) {
			if (source) {
				const fallbackResult = await node.search({ query, source: 'ytsearch' as any }, user);
				if (fallbackResult && fallbackResult.tracks && fallbackResult.tracks.length > 0) {
					result = fallbackResult;
				} else {
					displayMessage = ':x: Couldn\'t find what you were looking for :(';
					return [displayMessage, tracks];
				}
			} else {
				displayMessage = ':x: Couldn\'t find what you were looking for :(';
				return [displayMessage, tracks];
			}
		}

		// Filter out preview URLs (SoundCloud 30-second clips)
		if (result && result.tracks) {
			result.tracks = result.tracks.filter(
				(track: any) => !isPreviewUrl(track.info?.uri ?? '')
			);
			if (result.tracks.length === 0) {
				displayMessage = ':x: Couldn\'t find what you were looking for :(';
				return [displayMessage, tracks];
			}
		}

		switch (result.loadType) {
			case 'track':
				tracks = [
					new Song(result.tracks[0], Date.now(), requester, query)
				];
				displayMessage = `Queued [**${result.tracks[0].info.title}**](<${result.tracks[0].info.uri}>)`;
				break;
			case 'playlist':
				result.tracks.forEach(track =>
					tracks.push(
						new Song(track, Date.now(), requester, query)
					)
				);
				displayMessage = `Queued playlist [**${result.playlist?.name ?? 'Unknown'}**](<${query}>), it has a total of **${tracks.length}** tracks.`;
				break;
			case 'search':
				const [track] = result.tracks;
				tracks = [
					new Song(track, Date.now(), requester, query)
				];
				displayMessage = `Queued [**${track.info.title}**](<${track.info.uri}>)`;
				break;
			case 'empty':
			case 'error':
			default:
				displayMessage = ":x: Couldn't find what you were looking for :(";
				return [displayMessage, tracks];
		}

		return [displayMessage, tracks];
	} catch (error) {
		displayMessage = ":x: Couldn't find what you were looking for :(";
		return [displayMessage, tracks];
	}
}
