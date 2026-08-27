import { ApplyOptions } from '@sapphire/decorators';
import { Listener, type ListenerOptions } from '@sapphire/framework';

@ApplyOptions<ListenerOptions>({
	name: 'musicFinishNotify'
})
export class MusicFinishNotifyListener extends Listener {
	public override run(): void {
		// Inactivity disconnects removed — no-op
	}
}
