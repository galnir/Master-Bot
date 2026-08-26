import { ApplyOptions } from '@sapphire/decorators';
import { Command, CommandOptions, container } from '@sapphire/framework';
import {
	EmbedBuilder,
	GuildMember,
	TextChannel,
	VoiceChannel
} from 'discord.js';
import { TriviaQueue } from '../../lib/music/trivia/TriviaQueue';
import {
	getRandom,
	getLeaderBoard,
	capitalizeWords
} from '../../lib/music/trivia/utilFunctions';
import { readFileSync } from 'fs';
import { join } from 'path';
import Logger from '../../lib/logger';

interface TriviaSongObject {
	title: string;
	url: string;
	singers: string[];
}

@ApplyOptions<CommandOptions>({
	name: 'music-trivia',
	description: 'Play a fun music trivia with your friends!',
	preconditions: ['GuildOnly', 'inVoiceChannel']
})
export class MusicTriviaCommand extends Command {
	private activeTrivia = new Map<string, TriviaQueue>();

	public override registerApplicationCommands(registry: Command.Registry): void {
		registry.registerChatInputCommand(builder =>
			builder
				.setName(this.name)
				.setDescription(this.description)
				.addIntegerOption(option =>
					option
						.setName('rounds')
						.setDescription('Number of rounds (default 5, max 20)')
						.setMinValue(1)
						.setMaxValue(20)
						.setRequired(false)
				)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		const { client } = container;
		const guildId = interaction.guildId!;
		const member = interaction.member as GuildMember;
		const voiceChannel = member.voice.channel as VoiceChannel | null;

		if (!voiceChannel) {
			return interaction.reply({
				content: ':x: You need to be in a voice channel!',
				ephemeral: true
			});
		}

		if (this.activeTrivia.has(guildId)) {
			return interaction.reply({
				content: ':x: A trivia game is already running in this server!',
				ephemeral: true
			});
		}

		await interaction.deferReply();

		const rounds = interaction.options.getInteger('rounds') ?? 5;

		let songsArray: TriviaSongObject[];
		try {
			const songsPath = join(
				__dirname,
				'..',
				'..',
				'resources',
				'music-trivia',
				'songs.json'
			);
			const raw = readFileSync(songsPath, 'utf-8');
			songsArray = getRandom(JSON.parse(raw), rounds);
		} catch (err) {
			Logger.error('Failed to load trivia songs: ' + err);
			return interaction.followUp(':x: Failed to load trivia songs.');
		}

		const tracks: Array<{ encoded: string; info: any }> = [];
		const nodes = client.music.nodeManager.leastUsedNodes();
		const node = nodes[0];
		if (!node) {
			return interaction.followUp(':x: No Lavalink node available!');
		}

		for (let i = 0; i < songsArray.length; i++) {
			try {
				const result = await node.search(
					{ query: songsArray[i].url },
					interaction.user
				);
				if (result.tracks.length > 0) {
					tracks.push(result.tracks[0] as any);
				} else {
					Logger.warn(`Trivia: No result for "${songsArray[i].title}"`);
				}
			} catch (err) {
				Logger.warn(`Trivia: Failed to load track ${i + 1}: ${err}`);
			}
		}

		if (tracks.length === 0) {
			return interaction.followUp(
				':x: Could not load any trivia tracks. Try again later.'
			);
		}

		const trivia = new TriviaQueue(guildId);
		trivia.channel = interaction.channel as TextChannel;
		trivia.totalRounds = tracks.length;
		trivia.setTriviaSongs(songsArray.slice(0, tracks.length));

		let queue = client.queues.get(guildId);
		await queue.setTextChannelID(interaction.channel!.id);

		if (!queue.player) {
			queue.createPlayer(voiceChannel.id, interaction.channel!.id);
		}
		const player = queue.player;
		if (!player) {
			return interaction.followUp(':x: Failed to create music player.');
		}
		trivia.setPlayer(player);
		player.voiceChannelId = voiceChannel.id;

		if (!player.connected) {
			await player.connect();
		}

		tracks.forEach(track => trivia.addTrack(track));

		// Set initial scores for all members in voice channel
		const membersInChannel = voiceChannel.members;
		membersInChannel.forEach((m: GuildMember) => {
			if (m.user.bot) return;
			trivia.setScore(m.user.id, 0);
		});

		this.activeTrivia.set(guildId, trivia);

		const startEmbed = new EmbedBuilder()
			.setColor('#ff7373')
			.setTitle(':notes: Music Quiz Starting!')
			.setDescription(
				`Get ready! **${tracks.length}** songs incoming.\n` +
					'You have **30 seconds** per song to guess the **song name** or **artist**.\n' +
					'Type **skip** to skip a song. Use `/music-trivia` with rounds option to customize.'
			);
		await interaction.followUp({ embeds: [startEmbed] });

		// Register event listeners for this trivia session
		this.registerTriviaListeners(trivia, guildId);

		// Start first track
		return trivia.next();
	}

	private registerTriviaListeners(trivia: TriviaQueue, guildId: string): void {
		const { client } = container;

		const onTrackStart = async (player: any, track: any) => {
			if (player.guildId !== guildId) return;
			if (!trivia.channel) return;

			const roundEmbed = new EmbedBuilder()
				.setColor('#ff7373')
				.setTitle(
					`:notes: Song ${trivia.currentRound} / ${trivia.totalRounds}`
				)
				.setDescription(
					'**Guess the song name or the artist!**\nType your answer in chat.'
				);
			await trivia.channel.send({ embeds: [roundEmbed] });

			// Set up 30s guess window
			const filter = (msg: any) => {
				if (msg.author.bot) return false;
				if (msg.guild?.id !== guildId) return false;
				if (!trivia.score.has(msg.author.id)) return false;
				return true;
			};

			const collector = trivia.channel.createMessageCollector({
				filter,
				time: 30000
			});

			collector.on('collect', async (msg: any) => {
				const match = trivia.checkAnswer(msg.content);
				if (match) {
					trivia.addScore(msg.author.id, 1);
					await msg.reply(
						`:white_check_mark: **Correct!** The answer was **${capitalizeWords(match.title)}** by **${match.singers.join(', ')}**`
					);
					collector.stop('correct');
				}
			});

			collector.on('end', async (_collected, reason) => {
				if (!trivia.channel) return;

				if (reason !== 'correct') {
					const answer = trivia.currentTrackAnswers;
					if (answer) {
						const answerEmbed = new EmbedBuilder()
							.setColor('#ed4245')
							.setTitle(":x: Time's up!")
							.setDescription(
								`The answer was **${capitalizeWords(answer.title)}** by **${answer.singers.join(', ')}**`
							);
						await trivia.channel.send({ embeds: [answerEmbed] });
					}
				}

				// Small delay between rounds
				setTimeout(async () => {
					if (trivia.wasTriviaEndCalled) return;
					const hasMore = await trivia.next();
					if (!hasMore) {
						this.endTrivia(guildId);
					}
				}, 3000);
			});

			trivia.setGuessTimeout(
				setTimeout(() => {
					collector.stop('timeout');
				}, 30000)
			);
		};

		const onQueueEnd = async (player: any) => {
			if (player.guildId !== guildId) return;
			// Queue ended naturally
			this.endTrivia(guildId);
		};

		const onTrackEnd = async (player: any, track: any, payload: any) => {
			if (player.guildId !== guildId) return;
			// Track ended, next will be triggered by collector timeout
		};

		client.music.on('trackStart', onTrackStart);
		client.music.on('queueEnd', onQueueEnd);
		client.music.on('trackEnd', onTrackEnd);

		// Store cleanup function
		(trivia as any)._cleanup = () => {
			client.music.removeListener('trackStart', onTrackStart);
			client.music.removeListener('queueEnd', onQueueEnd);
			client.music.removeListener('trackEnd', onTrackEnd);
		};
	}

	private async endTrivia(guildId: string): Promise<void> {
		const trivia = this.activeTrivia.get(guildId);
		if (!trivia) return;

		this.activeTrivia.delete(guildId);
		trivia.wasTriviaEndCalled = true;
		trivia.clearGuessTimeout();

		// Cleanup listeners
		if ((trivia as any)._cleanup) {
			(trivia as any)._cleanup();
		}

		// Show leaderboard
		const sorted = trivia.getSortedScores();
		if (trivia.channel && sorted.length > 0) {
			const leaderboardEmbed = new EmbedBuilder()
				.setColor('#ff7373')
				.setTitle(':trophy: Music Trivia Results!')
				.setDescription(getLeaderBoard(sorted));
			await trivia.channel.send({ embeds: [leaderboardEmbed] });
		}

		// Disconnect
		const queue = container.client.queues.get(guildId);
		if (queue) {
			await queue.leave();
		}

		trivia.clear();
	}
}
