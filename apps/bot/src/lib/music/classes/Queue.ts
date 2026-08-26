import type {
	CommandInteraction,
	Guild,
	TextChannel,
	VoiceChannel
} from 'discord.js';
import { Song } from './Song';
import { container } from '@sapphire/framework';
import { deletePlayerEmbed } from '../buttonsCollector';
import { trpcNode } from '../../../trpc';
import Logger from '../../logger';
// @ts-ignore - lavalink-client is ESM, project is CJS
import type { Player } from 'lavalink-client';

export enum LoopType {
	None,
	Queue,
	Song
}

export interface Loop {
	type: LoopType;
	current: number;
	max: number;
}

export interface AddOptions {
	next?: boolean;
}

export class Queue {
	private _player: Player | undefined;

	public constructor(public readonly guildID: string) {}

	public get client() {
		return container.client;
	}

	public get player(): Player | undefined {
		if (!this._player) {
			this._player = this.client.music.players.get(this.guildID);
		}
		return this._player;
	}

	public get playing(): boolean {
		return this.player?.playing ?? false;
	}

	public get paused(): boolean {
		return this.player?.paused ?? false;
	}

	public get guild(): Guild {
		return this.client.guilds.cache.get(this.guildID) as Guild;
	}

	public get voiceChannel(): VoiceChannel | null {
		const player = this.player;
		if (!player?.voiceChannelId) return null;
		return (
			(this.guild.channels.cache.get(player.voiceChannelId) as VoiceChannel) ??
			null
		);
	}

	public get voiceChannelID(): string | null {
		return this.player?.voiceChannelId ?? null;
	}

	public createPlayer(voiceChannelId?: string, textChannelId?: string): Player {
		if (this._player) return this._player;
		const opts: any = { guildId: this.guildID };
		if (voiceChannelId) opts.voiceChannelId = voiceChannelId;
		if (textChannelId) opts.textChannelId = textChannelId;
		this._player = this.client.music.createPlayer(opts);
		return this._player;
	}

	public setPlayer(player: Player): void {
		this._player = player;
	}

	public destroyPlayer(): void {
		if (this.player) {
			this.player.destroy('queue_leave');
			this._player = undefined;
		}
	}

	// Start the queue
	public async start(replaying = false): Promise<boolean> {
		const np = await this.nowPlaying();
		if (!np) return this.next();

		try {
			const player = this.player;
			if (!player) return false;
			player.setVolume(await this.getVolume());
			await player.play();
		} catch (err) {
			Logger.error(err);
			// trackException handler will handle fallback for YouTube
			// Only leave if it's not a YouTube source (no fallback available)
			const song = np.song as Song;
			const ytSources = ['youtube', 'ytmsearch', 'ytsearch'];
			if (!ytSources.includes(song.sourceName)) {
				await this.leave();
			}
			// For YouTube sources, the trackException handler will fire
		}

		this.client.emit(
			replaying ? 'musicSongReplay' : 'musicSongPlay',
			this,
			np.song as Song
		);
		return true;
	}

	// Returns whether or not there are songs that can be played
	public async canStart(): Promise<boolean> {
		const player = this.player;
		if (!player) return false;
		return player.queue.tracks.length > 0 || player.queue.current !== null;
	}

	// add tracks to queue
	public async add(
		songs: Song | Array<Song>,
		options: AddOptions = {}
	): Promise<number> {
		const songsArray = Array.isArray(songs) ? songs : [songs];
		if (!songsArray.length) return 0;

		const player = this.player;
		if (!player) return 0;

		// Convert Song to lavalink-client Track format
		const tracks = songsArray.map(song => ({
			encoded: song.track,
			info: {
				identifier: song.identifier,
				title: song.title,
				author: song.author,
				length: song.length,
				isStream: song.isStream,
				isSeekable: song.isSeekable,
				uri: song.uri,
				sourceName: song.sourceName,
				position: song.position
			},
			pluginInfo: {},
			requester: song.requester
		}));

		if (options.next) {
			player.queue.add(tracks as any, 0);
		} else {
			player.queue.add(tracks as any);
		}

		this.syncQueueToDB();
		return songsArray.length;
	}

	public async pause(interaction?: CommandInteraction) {
		const player = this.player;
		if (!player) return;
		await player.pause();
		if (interaction) {
			this.client.emit('musicSongPause', interaction);
		}
	}

	public async resume(interaction?: CommandInteraction) {
		const player = this.player;
		if (!player) return;
		await player.resume();
		if (interaction) {
			this.client.emit('musicSongResume', interaction);
		}
	}

	/**
	 * Retrieves the volume of the track in the queue.
	 */
	public async getVolume(): Promise<number> {
		const player = this.player;
		if (!player) return 100;

		const queueStore = (this.client.music as any).queueStore;
		if (queueStore) {
			const stored = await queueStore.get(this.guildID);
			if (stored) {
				const parsed = await queueStore.parse(stored);
				if (parsed && (parsed as any).volume !== undefined) {
					return (parsed as any).volume;
				}
			}
		}

		const guildQuery = await trpcNode.guild.getGuild.query({
			id: this.guildID
		});

		if (guildQuery?.guild) {
			return guildQuery.guild.volume;
		}

		return player.volume ?? 100;
	}

	// set the volume of the track in the queue
	public async setVolume(
		value: number
	): Promise<{ previous: number; next: number }> {
		const player = this.player;
		if (!player) return { previous: 100, next: value };

		const previous = player.volume;
		await player.setVolume(value);

		const queueStore = (this.client.music as any).queueStore;
		if (queueStore) {
			const stored = await queueStore.get(this.guildID);
			const parsed = stored ? await queueStore.parse(stored) : {};
			(parsed as any).volume = value;
			await queueStore.set(this.guildID, queueStore.stringify(parsed as any));
		}

		await trpcNode.guild.updateVolume.mutate({
			guildId: this.guildID,
			volume: value
		});

		this.client.emit('musicSongVolumeUpdate', this, value);
		return {
			previous,
			next: value
		};
	}

	public async seek(position: number): Promise<void> {
		const player = this.player;
		if (!player) return;
		await player.seek(position);
	}

	// connect to a voice channel
	public async connect(channelID: string): Promise<void> {
		const player = this.createPlayer();
		player.voiceChannelId = channelID;
		await player.connect();
	}

	// leave the voice channel
	public async leave(): Promise<void> {
		const player = this.player;
		if (!player) return;

		if (await this.getEmbed()) {
			await deletePlayerEmbed(this);
		}
		if (this.client.leaveTimers[this.guildID]) {
			clearTimeout(this.client.leaveTimers[this.guildID]);
			delete this.client.leaveTimers[this.guildID];
		}

		await player.disconnect();
		await player.destroy('queue_leave');
		this._player = undefined;
		await this.setTextChannelID(null);
		this.syncQueueToDB();
	}

	public async getTextChannel(): Promise<TextChannel | null> {
		const id = this.player?.textChannelId;
		if (!id) return null;

		const channel = this.guild.channels.cache.get(id) ?? null;
		if (channel === null) {
			await this.setTextChannelID(null);
			return null;
		}

		return channel as TextChannel;
	}

	public getTextChannelID(): Promise<string | null> {
		return Promise.resolve(this.player?.textChannelId || null);
	}

	public setTextChannelID(channelID: null): Promise<null>;
	public async setTextChannelID(channelID: string): Promise<string>;
	public async setTextChannelID(
		channelID: string | null
	): Promise<string | null> {
		const player = this.player;
		if (player && channelID) {
			player.textChannelId = channelID;
		}
		return channelID;
	}

	public async getCurrentTrack(): Promise<Song | null> {
		const player = this.player;
		if (!player?.queue.current) return null;
		const track = player.queue.current;
		return new Song(track as any, undefined, (track as any).requester);
	}

	public async getAt(index: number): Promise<Song | undefined> {
		const player = this.player;
		if (!player) return undefined;
		const track = player.queue.tracks[index] as any;
		if (!track) return undefined;
		return new Song(track, undefined, track.requester);
	}

	public async removeAt(position: number): Promise<void> {
		const player = this.player;
		if (!player) return;
		player.queue.splice(position, 1);
		this.syncQueueToDB();
	}

	public async next({ skipped = false } = {}): Promise<boolean> {
		const player = this.player;
		if (!player) return false;

		// Get whether or not the queue is on replay mode.
		const replaying = await this.getReplay();

		// If not skipped (song ended) and is replaying, replay.
		if (!skipped && replaying) {
			return await this.start(true);
		}

		// If it was skipped, set replay back to false.
		if (replaying) await this.setReplay(false);

		// Get next track from queue
		const nextTrack = player.queue.tracks.shift();

		if (nextTrack) {
			player.queue.current = nextTrack as any;
			const result = await this.start(false);
			this.syncQueueToDB();
			return result;
		} else {
			// If there was no entry, disconnect from the voice channel.
			await this.leave();
			this.client.emit('musicFinish', this, true);
			this.syncQueueToDB();
			return false;
		}
	}

	public count(): Promise<number> {
		const player = this.player;
		return Promise.resolve(player?.queue.tracks.length ?? 0);
	}

	public async moveTracks(from: number, to: number): Promise<void> {
		const player = this.player;
		if (!player) return;
		const tracks = player.queue.tracks;
		if (from < 0 || from >= tracks.length || to < 0 || to >= tracks.length)
			return;
		const [track] = tracks.splice(from, 1);
		tracks.splice(to, 0, track);
	}

	public async shuffleTracks(): Promise<void> {
		const player = this.player;
		if (!player) return;
		await player.queue.shuffle();
		this.syncQueueToDB();
	}

	public async stop(): Promise<void> {
		const player = this.player;
		if (!player) return;
		await player.stopPlaying(true);
	}

	public async clearTracks(): Promise<void> {
		const player = this.player;
		if (!player) return;
		player.queue.splice(0, player.queue.tracks.length);
		this.syncQueueToDB();
	}

	public async skipTo(position: number): Promise<void> {
		const player = this.player;
		if (!player) return;
		// position is 1-indexed; tracks[0] = next track, so remove position-1 tracks before advancing
		player.queue.splice(0, position - 1);
		await this.next({ skipped: true });
	}

	public async nowPlaying(): Promise<{ song: Song; position: number } | null> {
		const player = this.player;
		if (!player?.queue.current) return null;

		const track = player.queue.current;
		const song = new Song(
			track as any,
			undefined,
			(track as any).requester
		);

		return {
			song,
			position: player.lastPosition ?? 0
		};
	}

	public async tracks(start = 0, end = -1): Promise<Song[]> {
		const player = this.player;
		if (!player) return [];
		const tracks = player.queue.tracks;
		if (end === -1) end = tracks.length;
		return tracks.slice(start, end).map(
			(t: any) => new Song(t, undefined, t.requester)
		);
	}

	public async setEmbed(id: string): Promise<void> {
		const player = this.player;
		if (player) {
			player.setData('embedMessageId', id);
		}
	}

	public async getEmbed(): Promise<string | null> {
		const player = this.player;
		if (!player) return null;
		return player.getData<string>('embedMessageId') ?? null;
	}

	public async deleteEmbed(): Promise<void> {
		const player = this.player;
		if (player) {
			player.deleteData('embedMessageId');
		}
	}

	// Get/set replay state using player custom data
	public async getReplay(): Promise<boolean> {
		const player = this.player;
		if (!player) return false;
		return player.getData<boolean>('replay') ?? false;
	}

	public async setReplay(value: boolean): Promise<boolean> {
		const player = this.player;
		if (player) {
			player.setData('replay', value);
		}
		this.client.emit('musicReplayUpdate', this, value);
		return value;
	}

	// Get system pause state
	public async getSystemPaused(): Promise<boolean> {
		const player = this.player;
		if (!player) return false;
		return player.getData<boolean>('systemPause') ?? false;
	}

	public async setSystemPaused(value: boolean): Promise<boolean> {
		const player = this.player;
		if (player) {
			player.setData('systemPause', value);
		}
		return value;
	}

	public async clear(): Promise<number> {
		const player = this.player;
		if (player) {
			player.queue.splice(0, player.queue.tracks.length);
			player.queue.current = null;
		}
		return 0;
	}

	public refresh() {
		return Promise.resolve();
	}

	public stringifySong(song: Song): string {
		return JSON.stringify(song);
	}

	public parseSongString(song: string): Song {
		return JSON.parse(song);
	}

	public async syncQueueToDB(): Promise<void> {
		try {
			const player = this.player;
			if (!player) return;

			const currentTrack = player.queue.current;
			const current = currentTrack
				? {
						title: (currentTrack as any).info?.title ?? 'Unknown',
						author: (currentTrack as any).info?.author ?? 'Unknown',
						uri: (currentTrack as any).info?.uri ?? '',
						identifier: (currentTrack as any).info?.identifier ?? '',
						sourceName: (currentTrack as any).info?.sourceName ?? 'unknown',
						duration: (currentTrack as any).info?.duration ?? 0,
						isStream: (currentTrack as any).info?.isStream ?? false,
						isSeekable: (currentTrack as any).info?.isSeekable ?? true,
						thumbnail: (currentTrack as any).info?.thumbnail ?? null,
						encoded: (currentTrack as any).encoded ?? '',
						requester: (currentTrack as any).requester ?? null
					}
				: null;

			const tracks = player.queue.tracks.map((track: any) => ({
				title: track.info?.title ?? 'Unknown',
				author: track.info?.author ?? 'Unknown',
				uri: track.info?.uri ?? '',
				identifier: track.info?.identifier ?? '',
				sourceName: track.info?.sourceName ?? 'unknown',
				duration: track.info?.duration ?? 0,
				isStream: track.info?.isStream ?? false,
				isSeekable: track.info?.isSeekable ?? true,
				thumbnail: track.info?.thumbnail ?? null,
				encoded: track.encoded ?? '',
				requester: track.requester ?? null
			}));

			await (trpcNode as any).queue.syncState.mutate({
				guildId: this.guildID,
				current,
				tracks: JSON.stringify(tracks)
			});
		} catch {
			// Silent fail — queue sync is best-effort
		}
	}
}
