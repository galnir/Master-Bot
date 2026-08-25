import { ApplyOptions } from '@sapphire/decorators';
import { Command } from '@sapphire/framework';
import { searchGifs } from '../../lib/klipy';

@ApplyOptions<Command.Options>({
	name: 'baka',
	description: 'Replies with a random baka gif!',
	preconditions: ['isCommandDisabled']
})
export class BakaCommand extends Command {
	public override registerApplicationCommands(registry: Command.Registry) {
		registry.registerChatInputCommand(builder =>
			builder.setName(this.name).setDescription(this.description)
		);
	}

	public override async chatInputRun(
		interaction: Command.ChatInputCommandInteraction
	) {
		try {
			const url = await searchGifs('baka anime');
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
