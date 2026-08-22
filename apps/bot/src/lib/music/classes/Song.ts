// @ts-ignore - lavalink-client is ESM, project is CJS
import type { Track } from 'lavalink-client';
import * as MetadataFilter from 'metadata-filter';

export interface RequesterInfo {
	avatar?: string | null;
	defaultAvatarURL?: string;
	id?: string;
	name?: string;
}

export class Song {
	readonly track: string;
	requester?: RequesterInfo;
	searchQuery?: string;
	length: number;
	identifier: string;
	author: string;
	isStream: boolean;
	position: number;
	title: string;
	uri: string;
	isSeekable: boolean;
	sourceName: string;
	thumbnail: string;
	added: number;

	constructor(
		track: string | Track,
		added?: number,
		requester?: RequesterInfo,
		searchQuery?: string
	) {
		this.track = typeof track === 'string' ? track : (track.encoded ?? '');
		this.requester = requester;
		this.searchQuery = searchQuery;
		this.added = added ?? Date.now();
		const filterSet = {
			song: [
				MetadataFilter.removeVersion,
				MetadataFilter.removeRemastered,
				MetadataFilter.fixTrackSuffix,
				MetadataFilter.removeLive,
				MetadataFilter.youtube,
				MetadataFilter.normalizeFeature
			]
		};
		const filter = MetadataFilter.createFilter(filterSet);

		if (typeof track !== 'string') {
			const info = track.info;
			this.length = info.duration ?? (info as any).length ?? 0;
			this.identifier = info.identifier;
			this.author = info.author;
			this.isStream = info.isStream;
			this.position = (info as any).position ?? 0;
			this.title = filter.filterField('song', info.title);
			this.uri = info.uri;
			this.isSeekable = info.isSeekable;
			this.sourceName = info.sourceName;
		} else {
			// Fallback for string tracks — minimal info
			this.length = 0;
			this.identifier = '';
			this.author = '';
			this.isStream = false;
			this.position = 0;
			this.title = 'Unknown Track';
			this.uri = '';
			this.isSeekable = false;
			this.sourceName = 'unknown';
		}
		// Thumbnails
		switch (this.sourceName) {
			case 'soundcloud': {
				this.thumbnail =
					'https://a-v2.sndcdn.com/assets/images/sc-icons/fluid-b4e7a64b8b.png';
				break;
			}
			case 'vimeo': {
				this.thumbnail = 'https://i.imgur.com/npxyTWi.png';
				break;
			}

			case 'youtube': {
				this.thumbnail = `https://img.youtube.com/vi/${this.identifier}/hqdefault.jpg`;
				break;
			}
			case 'twitch': {
				this.thumbnail = 'https://i.imgur.com/nO3f4jq.png';
				break;
			}

			default: {
				this.thumbnail = 'https://cdn.discordapp.com/embed/avatars/1.png';
				break;
			}
		}
	}
}
