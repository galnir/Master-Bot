import { ApplyOptions } from '@sapphire/decorators';
import { Listener, type ListenerOptions, container } from '@sapphire/framework';
import { deletePlayerEmbed } from '../../lib/music/buttonsCollector';
import type { Queue } from '../../lib/music/classes/Queue';

@ApplyOptions<ListenerOptions>({
	name: 'musicFinish'
})
export class MusicFinishListener extends Listener {
	public override async run(
		queue: Queue,
		skipped: boolean = false
	): Promise<void> {
		const channel = await queue.getTextChannel();
		const { client } = container;
		await deletePlayerEmbed(queue);
		if (skipped) return;
		client.leaveTimers[queue.guildID] = setTimeout(async () => {
			if (channel) client.emit('musicFinishNotify', channel);
			await queue.leave();
		}, 30000);
	}
}
