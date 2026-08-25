import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { searchGifs } from '../../lib/klipy';

@ApplyOptions<Command.Options>({
	name: 'slap',
	description: 'Replies with a random slap gif!',
	preconditions: ['isCommandDisabled']
})
export class SlapCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			const url = await searchGifs('slap anime');
			if (!url) {
				return interaction.reply({
					content: 'GIF feature is not configured. Please contact an admin.'
				});
			}
			return interaction.reply({ content: url });
		} catch {
			return interaction.reply({
				content: 'Something went wrong! Please try again later.'
			});
		}
	}
}
