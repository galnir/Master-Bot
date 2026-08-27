import { ApplyOptions } from '@sapphire/decorators';
import {
	Precondition,
	PreconditionOptions,
	PreconditionResult
} from '@sapphire/framework';
import { ChatInputCommandInteraction } from 'discord.js';
import { isAuthorizedUser } from '../lib/api/state';

@ApplyOptions<PreconditionOptions>({
	name: 'OwnerOnly'
})
export class OwnerOnlyPrecondition extends Precondition {
	public override chatInputRun(
		interaction: ChatInputCommandInteraction
	): PreconditionResult {
		if (!isAuthorizedUser(interaction.user.id)) {
			return this.error({
				message: 'This command can only be used by the bot owner.'
			});
		}

		return this.ok();
	}
}

declare module '@sapphire/framework' {
	export interface Preconditions {
		OwnerOnly: never;
	}
}
