import { ApplyOptions } from '@sapphire/decorators';
import { container, Listener, type ListenerOptions } from '@sapphire/framework';
import type { TextChannel } from 'discord.js';
import { embedButtons } from '../../lib/music/buttonHandler';
import { NowPlayingEmbed } from '../../lib/music/nowPlayingEmbed';
import type { Song } from '../../lib/music/classes/Song';
import { manageStageChannel } from '../../lib/music/channelHandler';

@ApplyOptions<ListenerOptions>({
	name: 'musicSongPlayMessage'
})
export class MusicSongPlayMessageListener extends Listener {
	public override async run(channel: TextChannel, track: Song): Promise<void> {
		const { client } = container;
		const queue = client.queues.get(channel.guild.id);
		const tracks = await queue.tracks();
		const player = queue.player;
		const NowPlaying = new NowPlayingEmbed(
			track,
			player?.lastPosition ?? 0,
			track.length ?? 0,
			player?.volume ?? 100,
			tracks,
			tracks.at(-1),
			queue.paused
		);
		try {
			if (channel.guild.members.me?.voice.channel) {
				await manageStageChannel(
					channel.guild.members.me.voice.channel,
					channel.guild.members.me,
					queue
				);
			}
			await embedButtons(await NowPlaying.NowPlayingEmbed(), queue, track);
		} catch (error) {
			console.log(error);
		}
	}
}
