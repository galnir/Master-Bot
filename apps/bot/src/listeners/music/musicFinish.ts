import { ApplyOptions } from '@sapphire/decorators';
import { Listener, type ListenerOptions } from '@sapphire/framework';
import type { Queue } from '../../lib/music/classes/Queue';

@ApplyOptions<ListenerOptions>({
	name: 'musicFinish'
})
export class MusicFinishListener extends Listener {
	public override async run(queue: Queue, skipped: boolean = false): Promise<void> {
		// No-op — queue advancement is handled by trackEnd/queueEnd listeners
	}
}
