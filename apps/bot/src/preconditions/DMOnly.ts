import { ApplyOptions } from '@sapphire/decorators';
import {
	Precondition,
	PreconditionOptions,
	PreconditionResult
} from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';

@ApplyOptions<PreconditionOptions>({
	name: 'DMOnly'
})
export class DMOnlyPrecondition extends Precondition {
	public override chatInputRun(
		interaction: ChatInputCommandInteraction
	): PreconditionResult {
		if (interaction.guildId) {
			return this.error({
				message: 'This command can only be used in DMs.'
			});
		}

		return this.ok();
	}
}

declare module '@sapphire/framework' {
	export interface Preconditions {
		DMOnly: never;
	}
}
