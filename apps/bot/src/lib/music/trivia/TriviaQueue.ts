import { container } from '@sapphire/framework';
import { normalizeValue } from './utilFunctions';
import type { TextChannel } from 'discord.js';
// @ts-ignore - lavalink-client is ESM, project is CJS
import type { Player } from 'lavalink-client';

export interface TriviaTrack {
	title: string;
	url: string;
	singers: string[];
}

export type TriviaScore = Map<string, number>;

export class TriviaQueue {
	tracks: Array<{ encoded: string; info: any }> = [];
	trackAnswers: TriviaTrack[] = [];
	currentTrackAnswers: TriviaTrack | null = null;
	score: TriviaScore = new Map();
	channel: TextChannel | null = null;
	wasTriviaEndCalled = false;
	currentRound = 0;
	totalRounds = 5;
	private _player: Player | null = null;
	private _guildId: string;
	private _guessTimeout: NodeJS.Timeout | null = null;

	constructor(guildId: string) {
		this._guildId = guildId;
	}

	get client() {
		return container.client;
	}

	get player(): Player | null {
		if (!this._player) {
			this._player = this.client.music.players.get(this._guildId) ?? null;
		}
		return this._player;
	}

	setPlayer(player: Player): void {
		this._player = player;
	}

	async next(): Promise<boolean> {
		const nextTrack = this.tracks.shift();
		if (!nextTrack) {
			this.client.emit('triviaEnd', this);
			return false;
		}

		const nextAnswer = this.trackAnswers.shift();
		this.currentTrackAnswers = nextAnswer ?? null;
		this.currentRound++;

		const player = this.player;
		if (!player) return false;

		player.queue.current = nextTrack as any;
		try {
			await player.play();
		} catch {
			this.client.emit('triviaEnd', this);
			return false;
		}

		this.client.emit('triviaTrackStart', this);
		return true;
	}

	skip(): void {
		this.clearGuessTimeout();
		this.player?.stopPlaying(false, false);
	}

	addTrack(track: { encoded: string; info: any }): void {
		this.tracks.push(track);
	}

	setTriviaSongs(songs: TriviaTrack[]): void {
		this.trackAnswers = songs;
	}

	setScore(userId: string, score: number): void {
		this.score.set(userId, score);
	}

	addScore(userId: string, points: number): void {
		const current = this.score.get(userId) ?? 0;
		this.score.set(userId, current + points);
	}

	getScore(userId: string): number {
		return this.score.get(userId) ?? 0;
	}

	clear(): void {
		this.tracks.length = 0;
		this.trackAnswers.length = 0;
		this.currentTrackAnswers = null;
		this.score.clear();
		this.currentRound = 0;
		this.clearGuessTimeout();
	}

	setGuessTimeout(timeout: NodeJS.Timeout): void {
		this.clearGuessTimeout();
		this._guessTimeout = timeout;
	}

	clearGuessTimeout(): void {
		if (this._guessTimeout) {
			clearTimeout(this._guessTimeout);
			this._guessTimeout = null;
		}
	}

	checkAnswer(input: string): TriviaTrack | null {
		if (!this.currentTrackAnswers) return null;
		const normalized = normalizeValue(input);

		const titleMatch =
			normalizeValue(this.currentTrackAnswers.title) === normalized;

		const singerMatch = this.currentTrackAnswers.singers.some(
			singer => normalizeValue(singer) === normalized
		);

		if (titleMatch || singerMatch) {
			return this.currentTrackAnswers;
		}
		return null;
	}

	getSortedScores(): [string, number][] {
		return Array.from(this.score.entries()).sort((a, b) => b[1] - a[1]);
	}
}
