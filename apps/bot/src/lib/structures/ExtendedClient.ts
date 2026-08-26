import { container, SapphireClient } from '@sapphire/framework';
import '@sapphire/plugin-hmr/register';
import {
	IntentsBitField,
	NewsChannel,
	TextChannel,
	ThreadChannel
} from 'discord.js';
import type { ClientTwitchExtension } from './../../lib/twitch/twitchAPI-types';
import { TwitchAPI } from '../twitch/twitchAPI';
// @ts-ignore - lavalink-client is ESM, project is CJS
import { LavalinkManager } from 'lavalink-client';
import { Queue } from '../music/classes/Queue';
import { Song } from '../music/classes/Song';
import { searchSongWithSource } from '../music/searchSong';

class QueueManager {
	private queues = new Map<string, Queue>();

	get(guildId: string): Queue {
		let queue = this.queues.get(guildId);
		if (!queue) {
			queue = new Queue(guildId);
			this.queues.set(guildId, queue);
		}
		return queue;
	}

	// Expose redis for embed storage compatibility
	get redis() {
		return (container.client.music as any).queueStore?.redis ?? null;
	}
}

export class ExtendedClient extends SapphireClient {
	readonly music: LavalinkManager;
	readonly queues: QueueManager;
	leaveTimers: { [key: string]: NodeJS.Timeout } = {};
	twitch: ClientTwitchExtension = {
		api: new TwitchAPI(
			process.env.TWITCH_CLIENT_ID,
			process.env.TWITCH_CLIENT_SECRET
		),
		auth: {
			access_token: '',
			refresh_token: '',
			expires_in: 0,
			token_type: '',
			scope: ['']
		},
		notifyList: {}
	};
	public constructor() {
		super({
			intents: [
				IntentsBitField.Flags.Guilds,
				IntentsBitField.Flags.GuildMembers,
				IntentsBitField.Flags.GuildMessages,
				IntentsBitField.Flags.GuildMessageReactions,
				IntentsBitField.Flags.GuildVoiceStates
			],
			logger: { level: 40 },
			loadMessageCommandListeners: true,
			hmr: {
				enabled: process.env.NODE_ENV === 'development'
			}
		});

		this.music = new LavalinkManager({
			nodes: [
				{
					authorization: process.env.LAVA_PASS || 'youshallnotpass',
					host: process.env.LAVA_HOST || 'localhost',
					port: process.env.LAVA_PORT ? +process.env.LAVA_PORT : 1339,
					id: 'Main',
					secure: process.env.LAVA_SECURE === 'true'
				}
			],
			sendToShard: (guildId, payload) =>
				this.guilds.cache.get(guildId)?.shard?.send(payload),
			autoSkip: true,
			client: {
				id: this.user?.id || '',
				username: this.user?.username || 'Master-Bot'
			},
			playerOptions: {
				applyVolumeAsFilter: false,
				defaultSearchPlatform: 'scsearch',
				volumeDecrementer: 0.75,
				onDisconnect: {
					autoReconnect: true,
					destroyPlayer: false
				},
				onEmptyQueue: {
					destroyAfterMs: 30000
				},
				useUnresolvedData: true
			},
			queueOptions: {
				maxPreviousTracks: 10
			},
			linksAllowed: true
		});

		this.queues = new QueueManager();

		// Forward all raw Discord events to the Lavalink client
		this.on('raw', (d: any) => {
			this.music.sendRawData(d);
		});

		// Shared track failure handler: fallback to SoundCloud when YouTube fails (including "This video requires login", exceptions, and stuck tracks)
		const handleTrackFailure = async (player: any, track: any, payload: any) => {
			const queue = this.queues.get(player.guildId);
			const currentSong = await queue.getCurrentTrack();
			if (!currentSong) {
				await queue.next({ skipped: true });
				return;
			}

			// Only fallback for YouTube sources
			const ytSources = ['youtube', 'ytmsearch', 'ytsearch'];
			if (!ytSources.includes(currentSong.sourceName)) {
				await queue.next({ skipped: true });
				return;
			}

			const query = currentSong.searchQuery || `${currentSong.title} ${currentSong.author}`;
			const channel = await queue.getTextChannel();

			try {
				const botUser = this.user;
				if (!botUser) {
					await queue.next({ skipped: true });
					return;
				}

				const fakeUser = {
					avatar: null,
					defaultAvatarURL: botUser.displayAvatarURL(),
					id: botUser.id,
					displayName: 'Master-Bot'
				} as any;

				const [, tracks] = await searchSongWithSource(query, fakeUser, 'scsearch');

				if (tracks.length > 0) {
					const fallbackSong = tracks[0];
					player.queue.current = {
						encoded: fallbackSong.track,
						info: {
							identifier: fallbackSong.identifier,
							title: fallbackSong.title,
							author: fallbackSong.author,
							duration: fallbackSong.length,
							isStream: fallbackSong.isStream,
							isSeekable: fallbackSong.isSeekable,
							uri: fallbackSong.uri,
							sourceName: fallbackSong.sourceName,
							position: 0,
							artworkUrl: null,
							isrc: null,
							extraInfo: {}
						}
					} as any;

					(player.queue.current as any).requester = currentSong.requester;

					try {
						if (channel) {
							channel.send(`:warning: YouTube returned login/restriction error for **${currentSong.title}**. Falling back to SoundCloud...`);
						}
						await player.play();
					} catch {
						if (channel) {
							channel.send(`:x: Both YouTube and SoundCloud failed for **${currentSong.title}**. Skipping...`);
						}
						await queue.next({ skipped: true });
					}
				} else {
					if (channel) {
						channel.send(`:x: YouTube failed (login required) and no SoundCloud result for **${currentSong.title}**. Skipping...`);
					}
					await queue.next({ skipped: true });
				}
			} catch (err) {
				console.error('Track exception fallback error:', err);
				await queue.next({ skipped: true });
			}
		};

		this.music.on('trackError', handleTrackFailure);
		this.music.on('trackStuck', handleTrackFailure);

		this.music.on('trackStart', async (player: any, track: any) => {
			const queue = this.queues.get(player.guildId);
			if (!queue) return;

			if (this.leaveTimers[player.guildId]) {
				clearTimeout(this.leaveTimers[player.guildId]);
				delete this.leaveTimers[player.guildId];
			}

			const currentTrack = player.queue.current ?? track;
			const song = new Song(
				currentTrack as any,
				undefined,
				(currentTrack as any).requester
			);

			this.emit('musicSongPlay', queue, song);
			await queue.syncQueueToDB();
		});

		this.music.on('queueEnd', async (player: any) => {
			const queue = this.queues.get(player.guildId);
			if (!queue) return;

			await queue.syncQueueToDB();
			this.emit('musicFinish', queue, false);
		});
	}
}
export type MessageChannel = TextChannel | ThreadChannel | NewsChannel | null;

declare module '@sapphire/framework' {
	interface SapphireClient {
		readonly music: LavalinkManager;
		readonly queues: QueueManager;
		leaveTimers: { [key: string]: NodeJS.Timeout };
		twitch: ClientTwitchExtension;
	}
}
