import { container } from '@sapphire/framework';
import { Song } from './classes/Song';
import type { User } from 'discord.js';

const SPOTIFY_URL_REGEX = /open\.spotify\.com\/(track|album|playlist|artist)\//;
const SPOTIFY_URI_REGEX = /^spotify:(track|album|playlist|artist):/;
const SPOTIFY_SEARCH_PREFIX = /^(spsearch|sprec):/;

function isSpotifyQuery(query: string): boolean {
	return SPOTIFY_URL_REGEX.test(query)
		|| SPOTIFY_URI_REGEX.test(query)
		|| SPOTIFY_SEARCH_PREFIX.test(query);
}

export default async function searchSong(
	query: string,
	user: User
): Promise<[string, Song[]]> {
	const defaultSource = (process.env.YOUTUBE_API_KEY || process.env.YOUTUBE_API) ? 'ytsearch' : 'scsearch';
	return searchSongWithSource(query, user, defaultSource);
}

export async function searchSongWithSource(
	query: string,
	user: User,
	source: 'ytmsearch' | 'ytsearch' | 'scsearch' | 'bcsearch' | string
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
		const isSpotify = isSpotifyQuery(query);
		const searchOptions = isSpotify
			? { query }
			: { query, source: source as any };

		const result = await node.search(searchOptions, user);

		if (!result || !result.tracks || result.tracks.length === 0) {
			displayMessage = ":x: Couldn't find what you were looking for :(";
			return [displayMessage, tracks];
		}

		switch (result.loadType) {
			case 'track':
				tracks = [
					new Song(result.tracks[0], Date.now(), requester, query)
				];
				displayMessage = `Queued [**${result.tracks[0].info.title}**](${result.tracks[0].info.uri})`;
				break;
			case 'playlist':
				result.tracks.forEach(track =>
					tracks.push(
						new Song(track, Date.now(), requester, query)
					)
				);
				displayMessage = `Queued playlist [**${result.playlist?.name ?? 'Unknown'}**](${query}), it has a total of **${tracks.length}** tracks.`;
				break;
			case 'search':
				const [track] = result.tracks;
				tracks = [
					new Song(track, Date.now(), requester, query)
				];
				displayMessage = `Queued [**${track.info.title}**](${track.info.uri})`;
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
