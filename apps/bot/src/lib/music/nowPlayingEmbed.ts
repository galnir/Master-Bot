import { container } from '@sapphire/framework';
import { EmbedBuilder } from 'discord.js';
import type { Song } from './classes/Song';

export class NowPlayingEmbed {
	track: Song;
	length: number;
	volume: number;
	queue?: Song[];
	paused?: Boolean;

	public constructor(
		track: Song,
		_position: number | undefined,
		length: number,
		volume: number,
		queue?: Song[],
		_last?: Song,
		paused?: Boolean
	) {
		this.track = track;
		this.length = length;
		this.volume = volume;
		this.queue = queue;
		this.paused = paused;
	}

	public async NowPlayingEmbed(): Promise<EmbedBuilder> {
		const userAvatar = this.track.requester?.avatar
			? `https://cdn.discordapp.com/avatars/${this.track.requester?.id}/${this.track.requester?.avatar}.png`
			: this.track.requester?.defaultAvatarURL ??
			  'https://cdn.discordapp.com/embed/avatars/1.png';

		const botUser = container.client.user;
		const botAvatarUrl = botUser?.displayAvatarURL() ?? 'https://cdn.discordapp.com/embed/avatars/0.png';

		const vol = this.volume;
		let volumeIcon: string = ':speaker: ';
		if (vol > 50) volumeIcon = ':loud_sound: ';
		if (vol <= 50 && vol > 20) volumeIcon = ':sound: ';

		const durationText = this.track.isSeekable
			? this.formatDuration(this.length)
			: ':red_circle: Live Stream';

		const embedFieldData = [
			{ name: 'Artist', value: this.track.author || 'Unknown', inline: true },
			{ name: 'Duration', value: durationText, inline: true },
			{ name: 'Volume', value: `${volumeIcon} ${this.volume}%`, inline: true }
		];

		if (this.track.albumName) {
			embedFieldData.push({
				name: 'Album',
				value: this.track.albumName,
				inline: true
			});
		}

		if (this.queue?.length) {
			embedFieldData.push(
				{
					name: 'Queue',
					value: `:notes: ${this.queue.length} ${
						this.queue.length == 1 ? 'Song' : 'Songs'
					}`,
					inline: true
				},
				{
					name: 'Next',
					value: `[${this.queue[0].title} — ${this.queue[0].author}](${this.queue[0].uri})`,
					inline: false
				}
			);
		}

		const embed = new EmbedBuilder()
			.setTitle(
				`${this.paused ? ':pause_button: ' : ':arrow_forward: '} ${
					this.track.title
				}`
			)
			.setAuthor({
				name: 'Now Playing',
				iconURL: botAvatarUrl
			})
			.setURL(this.track.uri)
			.setColor('#1DB954')
			.addFields(embedFieldData)
			.setTimestamp(this.track.added ?? Date.now())
			.setFooter({
				text: `Requested By ${this.track.requester?.name}`,
				iconURL: userAvatar
			});

		if (this.track.thumbnail) {
			embed.setThumbnail(this.track.thumbnail);
		}

		return embed;
	}

	private formatDuration(ms: number): string {
		const hours = Math.floor(ms / 3_600_000);
		const minutes = Math.floor((ms % 3_600_000) / 60_000);
		const seconds = Math.floor((ms % 60_000) / 1_000);
		const pad = (n: number) => n.toString().padStart(2, '0');
		return hours > 0
			? `${hours}:${pad(minutes)}:${pad(seconds)}`
			: `${minutes}:${pad(seconds)}`;
	}
}
